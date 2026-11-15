using System.Diagnostics;
using System.Globalization;
using System.Text;
using CompressKly.Application.Interfaces;
using CompressKly.Core.Enums;
using CompressKly.Core.Exceptions;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace CompressKly.Infrastructure.Compression;

/// <summary>
/// Compressão com binários FFmpeg LGPL empacotados; validação prévia via FFmpeg.AutoGen (MIT).
/// </summary>
public sealed class FfmpegVideoCompressor : IVideoCompressor
{
    private readonly FfmpegOptions _options;
    private readonly FfmpegLibraryLoader _loader;
    private readonly FfmpegMediaValidator _validator;
    private readonly ILogger<FfmpegVideoCompressor> _logger;

    public FfmpegVideoCompressor(
        IOptions<FfmpegOptions> options,
        FfmpegLibraryLoader loader,
        FfmpegMediaValidator validator,
        ILogger<FfmpegVideoCompressor> logger)
    {
        _options = options.Value;
        _loader = loader;
        _validator = validator;
        _logger = logger;
    }

    public async Task CompressAsync(
        string inputPath,
        string outputPath,
        CompressionQuality quality,
        Action<int>? onProgress = null,
        CancellationToken cancellationToken = default)
    {
        _loader.EnsureInitialized();

        // Validação nativa (AutoGen) antes de qualquer processamento.
        var probe = _validator.ValidateMp4(inputPath);

        Directory.CreateDirectory(Path.GetDirectoryName(outputPath)!);

        var preset = GetPreset(quality);
        var durationSeconds = probe.DurationSeconds;

        var args = new StringBuilder();
        args.Append("-y ");
        args.Append(CultureInfo.InvariantCulture, $"-i \"{inputPath}\" ");
        args.Append(CultureInfo.InvariantCulture, $"-c:v {_options.VideoEncoder} ");
        args.Append(CultureInfo.InvariantCulture, $"-b:v {preset.VideoBitrate} ");
        args.Append("-c:a aac ");
        args.Append(CultureInfo.InvariantCulture, $"-b:a {preset.AudioBitrate} ");
        args.Append("-movflags +faststart ");
        args.Append("-pix_fmt yuv420p ");

        if (!string.IsNullOrWhiteSpace(preset.Scale))
        {
            args.Append(CultureInfo.InvariantCulture, $"-vf \"{preset.Scale}\" ");
        }

        args.Append($"\"{outputPath}\"");

        var startInfo = new ProcessStartInfo
        {
            FileName = _loader.FfmpegExecutable,
            Arguments = args.ToString(),
            WorkingDirectory = _loader.BinariesDirectory,
            RedirectStandardError = true,
            RedirectStandardOutput = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        // Garante que as DLLs LGPL do diretório empacotado sejam encontradas.
        var pathEnv = startInfo.Environment["PATH"] ?? string.Empty;
        startInfo.Environment["PATH"] = _loader.BinariesDirectory + Path.PathSeparator + pathEnv;

        using var process = new Process { StartInfo = startInfo, EnableRaisingEvents = true };

        try
        {
            if (!process.Start())
            {
                throw new CompressionException("O processador de vídeo está indisponível no momento. Tente mais tarde.");
            }
        }
        catch (Exception ex) when (ex is not CompressionException)
        {
            throw new CompressionException(
                "O processador de vídeo está indisponível no momento. Tente mais tarde.",
                ex);
        }

        var stderr = new StringBuilder();
        process.ErrorDataReceived += (_, e) =>
        {
            if (string.IsNullOrWhiteSpace(e.Data))
            {
                return;
            }

            stderr.AppendLine(e.Data);
            var percent = TryParseProgress(e.Data, durationSeconds);
            if (percent is not null)
            {
                onProgress?.Invoke(percent.Value);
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
            _logger.LogError(
                "FFmpeg falhou (code {Code}, encoder {Encoder}): {Error}",
                process.ExitCode,
                _options.VideoEncoder,
                stderr.ToString());
            throw new CompressionException("Não foi possível comprimir o vídeo. Tente novamente.");
        }

        onProgress?.Invoke(100);
    }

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

    private static int? TryParseProgress(string line, double? durationSeconds)
    {
        const string marker = "time=";
        var index = line.IndexOf(marker, StringComparison.Ordinal);
        if (index < 0 || durationSeconds is null or <= 0)
        {
            return null;
        }

        var token = line[(index + marker.Length)..].Split(' ', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault();
        if (token is null || !TimeSpan.TryParse(token, CultureInfo.InvariantCulture, out var elapsed))
        {
            return null;
        }

        var percent = (int)Math.Round(elapsed.TotalSeconds / durationSeconds.Value * 100d);
        return Math.Clamp(percent, 0, 99);
    }

    private static QualityPreset GetPreset(CompressionQuality quality) => quality switch
    {
        // Bitrate em vez de CRF: libopenh264 (LGPL) não usa o mesmo modelo do libx264 (GPL).
        CompressionQuality.High => new QualityPreset("4M", "160k", null),
        CompressionQuality.Max => new QualityPreset("1M", "96k", "scale='min(1280,iw)':-2"),
        _ => new QualityPreset("2M", "128k", null)
    };

    private sealed record QualityPreset(string VideoBitrate, string AudioBitrate, string? Scale);
}
