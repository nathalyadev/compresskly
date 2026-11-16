using System.Runtime.InteropServices;
using CompressKly.Application.Interfaces;
using CompressKly.Core.Exceptions;
using FFmpeg.AutoGen;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace CompressKly.Infrastructure.Compression;

/// <summary>
/// Valida imagens com assinatura + API nativa (FFmpeg.AutoGen) antes do processamento.
/// </summary>
public sealed class FfmpegImageValidator : IImageFileValidator
{
    private static readonly HashSet<string> AllowedImageFormatTokens = new(StringComparer.OrdinalIgnoreCase)
    {
        "image2", "png_pipe", "jpeg_pipe", "gif", "gif_pipe", "bmp_pipe", "tiff_pipe",
        "webp", "webp_pipe", "mjpeg", "jpeg", "png", "bmp", "tiff", "svg_pipe",
        "avif", "heif", "heic", "ico", "psd", "pam_pipe", "pbm_pipe", "pgm_pipe", "ppm_pipe"
    };

    private readonly FfmpegLibraryLoader _loader;
    private readonly ImageOptions _options;
    private readonly ILogger<FfmpegImageValidator> _logger;

    public FfmpegImageValidator(
        FfmpegLibraryLoader loader,
        IOptions<ImageOptions> options,
        ILogger<FfmpegImageValidator> logger)
    {
        _loader = loader;
        _options = options.Value;
        _logger = logger;
    }

    public void ValidateImage(string inputPath)
    {
        if (string.IsNullOrWhiteSpace(inputPath) || !File.Exists(inputPath))
        {
            throw new ValidationException("Arquivo de imagem não encontrado para validação.");
        }

        ValidateSignature(inputPath);
        _loader.EnsureInitialized();
        ProbeAndValidate(inputPath);
    }

    private static void ValidateSignature(string inputPath)
    {
        Span<byte> header = stackalloc byte[16];
        using var stream = File.OpenRead(inputPath);
        var read = stream.Read(header);
        if (read < 12 || !ImageSignature.LooksLikeSupportedImage(header[..read]))
        {
            throw new ValidationException("O arquivo enviado não é uma imagem suportada.");
        }
    }

    private unsafe void ProbeAndValidate(string inputPath)
    {
        AVFormatContext* formatContext = null;

        try
        {
            var openResult = ffmpeg.avformat_open_input(&formatContext, inputPath, null, null);
            if (openResult < 0)
            {
                throw new ValidationException("O arquivo enviado não é uma imagem suportada.");
            }

            if (ffmpeg.avformat_find_stream_info(formatContext, null) < 0)
            {
                throw new ValidationException(
                    "Não foi possível ler a imagem. Verifique se o arquivo está íntegro.");
            }

            var formatName = formatContext->iformat is null
                ? string.Empty
                : Marshal.PtrToStringAnsi((IntPtr)formatContext->iformat->name) ?? string.Empty;

            if (!IsAllowedImageContainer(formatName))
            {
                _logger.LogWarning("Container de imagem rejeitado: {Format}", formatName);
                throw new ValidationException("O arquivo enviado não é uma imagem suportada.");
            }

            var streamIndex = ffmpeg.av_find_best_stream(
                formatContext,
                AVMediaType.AVMEDIA_TYPE_VIDEO,
                -1,
                -1,
                null,
                0);

            if (streamIndex < 0)
            {
                throw new ValidationException("O arquivo não contém dados de imagem válidos.");
            }

            var stream = formatContext->streams[streamIndex];
            if (stream is null || stream->codecpar is null)
            {
                throw new ValidationException("Parâmetros da imagem indisponíveis.");
            }

            var codecpar = stream->codecpar;
            if (codecpar->width <= 0 || codecpar->height <= 0)
            {
                throw new ValidationException("Dimensões de imagem inválidas.");
            }

            var megapixels = codecpar->width / 1_000_000d * codecpar->height;
            if (megapixels > _options.MaxMegapixels)
            {
                throw new ValidationException(
                    $"A imagem excede o limite de {_options.MaxMegapixels} megapixels.");
            }

            // Rejeita mídia claramente audiovisual (vídeos longos disfarçados).
            double? durationSeconds = null;
            if (formatContext->duration > 0)
            {
                durationSeconds = formatContext->duration / (double)ffmpeg.AV_TIME_BASE;
            }

            if (durationSeconds is > 3)
            {
                throw new ValidationException(
                    "O arquivo enviado parece ser um vídeo. Use o endpoint de vídeos.");
            }

            _logger.LogInformation(
                "Imagem validada: format={Format}, size={Width}x{Height}",
                formatName,
                codecpar->width,
                codecpar->height);
        }
        finally
        {
            if (formatContext is not null)
            {
                ffmpeg.avformat_close_input(&formatContext);
            }
        }
    }

    private static bool IsAllowedImageContainer(string formatName)
    {
        if (string.IsNullOrWhiteSpace(formatName))
        {
            return false;
        }

        var tokens = formatName.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Any(token => AllowedImageFormatTokens.Contains(token)))
        {
            return true;
        }

        // Alguns demuxers reportam apenas o nome do codec/container sem token da lista.
        return tokens.Any(token =>
            token.Contains("image", StringComparison.OrdinalIgnoreCase) ||
            token.Contains("png", StringComparison.OrdinalIgnoreCase) ||
            token.Contains("jpeg", StringComparison.OrdinalIgnoreCase) ||
            token.Contains("jpg", StringComparison.OrdinalIgnoreCase) ||
            token.Contains("webp", StringComparison.OrdinalIgnoreCase) ||
            token.Contains("gif", StringComparison.OrdinalIgnoreCase) ||
            token.Contains("bmp", StringComparison.OrdinalIgnoreCase) ||
            token.Contains("tiff", StringComparison.OrdinalIgnoreCase) ||
            token.Contains("avif", StringComparison.OrdinalIgnoreCase) ||
            token.Contains("heif", StringComparison.OrdinalIgnoreCase));
    }
}
