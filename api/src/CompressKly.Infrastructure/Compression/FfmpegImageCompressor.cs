using System.Diagnostics;
using System.Globalization;
using System.Text;
using CompressKly.Application.DTOs;
using CompressKly.Application.Interfaces;
using CompressKly.Core.Enums;
using CompressKly.Core.Exceptions;
using Microsoft.Extensions.Logging;

namespace CompressKly.Infrastructure.Compression;

/// <summary>
/// Compressão/conversão de imagens via binários FFmpeg LGPL empacotados.
/// </summary>
public sealed class FfmpegImageCompressor : IImageCompressor
{
    private readonly FfmpegLibraryLoader _loader;
    private readonly IImageFileValidator _imageValidator;
    private readonly ILogger<FfmpegImageCompressor> _logger;

    public FfmpegImageCompressor(
        FfmpegLibraryLoader loader,
        IImageFileValidator imageValidator,
        ILogger<FfmpegImageCompressor> logger)
    {
        _loader = loader;
        _imageValidator = imageValidator;
        _logger = logger;
    }

    public async Task<CompressImageResult> CompressAsync(
        Stream content,
        string fileName,
        ImageOutputFormat format,
        int quality,
        CancellationToken cancellationToken = default)
    {
        _loader.EnsureInitialized();

        await using var session = TempFileSession.Create("img");
        var inputExtension = NormalizeInputExtension(fileName);
        var inputPath = session.CreatePath($"input{inputExtension}");
        var outputPath = session.CreatePath($"output{GetExtension(format)}");

        await SaveInputAsync(content, inputPath, cancellationToken);

        _imageValidator.ValidateImage(inputPath);

        var args = BuildArguments(inputPath, outputPath, format, quality);
        await RunFfmpegAsync(args, cancellationToken);

        if (!File.Exists(outputPath))
        {
            throw new CompressionException("Não foi possível processar a imagem. Tente novamente.");
        }

        var outputBytes = await File.ReadAllBytesAsync(outputPath, cancellationToken);
        if (outputBytes.Length == 0)
        {
            throw new CompressionException("A imagem processada está vazia.");
        }

        var originalSize = new FileInfo(inputPath).Length;
        var outputName = BuildOutputFileName(fileName, format);

        return new CompressImageResult(
            outputBytes,
            outputName,
            GetContentType(format),
            originalSize,
            outputBytes.Length);
    }

    private async Task RunFfmpegAsync(string arguments, CancellationToken cancellationToken)
    {
        var startInfo = new ProcessStartInfo
        {
            FileName = _loader.FfmpegExecutable,
            Arguments = arguments,
            WorkingDirectory = _loader.BinariesDirectory,
            RedirectStandardError = true,
            RedirectStandardOutput = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        var pathEnv = startInfo.Environment["PATH"] ?? string.Empty;
        startInfo.Environment["PATH"] = _loader.BinariesDirectory + Path.PathSeparator + pathEnv;

        using var process = new Process { StartInfo = startInfo, EnableRaisingEvents = true };
        var stderr = new StringBuilder();

        try
        {
            if (!process.Start())
            {
                throw new CompressionException(
                    "O processador de imagem está indisponível no momento. Tente mais tarde.");
            }
        }
        catch (Exception ex) when (ex is not CompressionException)
        {
            throw new CompressionException(
                "O processador de imagem está indisponível no momento. Tente mais tarde.",
                ex);
        }

        process.ErrorDataReceived += (_, e) =>
        {
            if (!string.IsNullOrWhiteSpace(e.Data))
            {
                stderr.AppendLine(e.Data);
            }
        };

        process.BeginErrorReadLine();

        try
        {
            await process.WaitForExitAsync(cancellationToken);
        }
        catch (OperationCanceledException)
        {
            TryKill(process);
            throw;
        }

        if (process.ExitCode != 0)
        {
            _logger.LogError("FFmpeg imagem falhou (code {Code}): {Error}", process.ExitCode, stderr.ToString());
            throw new CompressionException("Não foi possível processar a imagem. Verifique o formato e tente novamente.");
        }
    }

    private static string BuildArguments(
        string inputPath,
        string outputPath,
        ImageOutputFormat format,
        int quality)
    {
        var args = new StringBuilder();
        args.Append("-y -hide_banner -loglevel error ");
        args.Append(CultureInfo.InvariantCulture, $"-i \"{inputPath}\" ");
        args.Append("-frames:v 1 ");
        args.Append("-map_metadata -1 ");
        args.Append(BuildEncoderArgs(format, quality));
        args.Append(CultureInfo.InvariantCulture, $" \"{outputPath}\"");
        return args.ToString();
    }

    private static string BuildEncoderArgs(ImageOutputFormat format, int quality)
    {
        var q = Math.Clamp(quality, 1, 100);

        return format switch
        {
            // JPEG: qscale 2 (melhor) .. 31 (pior)
            ImageOutputFormat.Jpeg =>
                $"-c:v mjpeg -q:v {MapJpegQuality(q)} -pix_fmt yuvj420p",

            // PNG: lossless; quality controla compression_level (0 rápido/grande .. 9 menor)
            ImageOutputFormat.Png =>
                $"-c:v png -compression_level {MapPngCompression(q)}",

            // WebP: quality 0-100 (maior = melhor)
            ImageOutputFormat.WebP =>
                $"-c:v libwebp -quality {q} -compression_level 6",

            // AVIF: CRF menor = melhor; cpu-used favorece latência
            ImageOutputFormat.Avif =>
                $"-c:v libaom-av1 -still-picture 1 -crf {MapAvifCrf(q)} -cpu-used 6 -row-mt 1",

            _ => throw new ValidationException("Formato de saída inválido. Use jpeg, png, webp ou avif.")
        };
    }

    private static int MapJpegQuality(int quality)
    {
        // 100 -> 2, 1 -> 31
        var qscale = (int)Math.Round(31d - (quality - 1) * 29d / 99d);
        return Math.Clamp(qscale, 2, 31);
    }

    private static int MapPngCompression(int quality)
    {
        // qualidade alta => menos esforço de compressão (arquivo maior, mais rápido)
        var level = (int)Math.Round((100 - quality) * 9d / 99d);
        return Math.Clamp(level, 0, 9);
    }

    private static int MapAvifCrf(int quality)
    {
        // 100 -> 18, 1 -> 50 (faixa prática para stills)
        var crf = (int)Math.Round(50d - (quality - 1) * 32d / 99d);
        return Math.Clamp(crf, 18, 50);
    }

    private static async Task SaveInputAsync(Stream content, string inputPath, CancellationToken cancellationToken)
    {
        await using var file = new FileStream(
            inputPath,
            FileMode.Create,
            FileAccess.Write,
            FileShare.None,
            bufferSize: 82_000,
            options: FileOptions.Asynchronous | FileOptions.SequentialScan);

        if (content.CanSeek)
        {
            content.Position = 0;
        }

        await content.CopyToAsync(file, cancellationToken);
        await file.FlushAsync(cancellationToken);
    }

    private static string NormalizeInputExtension(string fileName)
    {
        var extension = Path.GetExtension(fileName);
        return string.IsNullOrWhiteSpace(extension) ? ".img" : extension.ToLowerInvariant();
    }

    private static string BuildOutputFileName(string originalFileName, ImageOutputFormat format)
    {
        var baseName = Path.GetFileNameWithoutExtension(originalFileName);
        if (string.IsNullOrWhiteSpace(baseName))
        {
            baseName = "image";
        }

        var sanitized = new string(baseName
            .Select(ch => char.IsLetterOrDigit(ch) || ch is '_' or '-' ? ch : '_')
            .ToArray());

        if (sanitized.Length > 80)
        {
            sanitized = sanitized[..80];
        }

        return $"{sanitized}{GetExtension(format)}";
    }

    private static string GetExtension(ImageOutputFormat format) => format switch
    {
        ImageOutputFormat.Jpeg => ".jpg",
        ImageOutputFormat.Png => ".png",
        ImageOutputFormat.WebP => ".webp",
        ImageOutputFormat.Avif => ".avif",
        _ => ".bin"
    };

    private static string GetContentType(ImageOutputFormat format) => format switch
    {
        ImageOutputFormat.Jpeg => "image/jpeg",
        ImageOutputFormat.Png => "image/png",
        ImageOutputFormat.WebP => "image/webp",
        ImageOutputFormat.Avif => "image/avif",
        _ => "application/octet-stream"
    };

    private static void TryKill(Process process)
    {
        try
        {
            if (!process.HasExited)
            {
                process.Kill(entireProcessTree: true);
            }
        }
        catch
        {
            // ignore
        }
    }
}
