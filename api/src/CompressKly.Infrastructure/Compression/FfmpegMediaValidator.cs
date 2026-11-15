using System.Runtime.InteropServices;
using CompressKly.Application.Interfaces;
using CompressKly.Core.Exceptions;
using FFmpeg.AutoGen;
using Microsoft.Extensions.Logging;

namespace CompressKly.Infrastructure.Compression;

public sealed class MediaProbeResult
{
    public required string FormatName { get; init; }
    public required int Width { get; init; }
    public required int Height { get; init; }
    public required string VideoCodec { get; init; }
    public double? DurationSeconds { get; init; }
    public bool HasAudio { get; init; }
}

/// <summary>
/// Valida arquivos de mídia com a API nativa via FFmpeg.AutoGen antes do processamento.
/// </summary>
public sealed class FfmpegMediaValidator : IMediaFileValidator
{
    private static readonly HashSet<string> AllowedFormatTokens = new(StringComparer.OrdinalIgnoreCase)
    {
        "mp4", "mov", "m4a", "3gp", "3g2", "mj2", "ismv", "isma", "psp", "f4v"
    };

    private readonly FfmpegLibraryLoader _loader;
    private readonly ILogger<FfmpegMediaValidator> _logger;

    public FfmpegMediaValidator(FfmpegLibraryLoader loader, ILogger<FfmpegMediaValidator> logger)
    {
        _loader = loader;
        _logger = logger;
    }

    void IMediaFileValidator.ValidateMp4(string inputPath) => ValidateMp4(inputPath);

    public MediaProbeResult ValidateMp4(string inputPath)
    {
        if (string.IsNullOrWhiteSpace(inputPath) || !File.Exists(inputPath))
        {
            throw new ValidationException("Arquivo de vídeo não encontrado para validação.");
        }

        _loader.EnsureInitialized();

        return ProbeAndValidate(inputPath);
    }

    private unsafe MediaProbeResult ProbeAndValidate(string inputPath)
    {
        AVFormatContext* formatContext = null;

        try
        {
            var openResult = ffmpeg.avformat_open_input(&formatContext, inputPath, null, null);
            if (openResult < 0)
            {
                throw new ValidationException(
                    "O arquivo selecionado não é um vídeo MP4 válido.");
            }

            if (ffmpeg.avformat_find_stream_info(formatContext, null) < 0)
            {
                throw new ValidationException(
                    "Não foi possível ler os streams do vídeo. Verifique se o arquivo está íntegro.");
            }

            var formatName = formatContext->iformat is null
                ? string.Empty
                : Marshal.PtrToStringAnsi((IntPtr)formatContext->iformat->name) ?? string.Empty;

            if (!IsAllowedContainer(formatName))
            {
                _logger.LogWarning("Container rejeitado: {Format}", formatName);
                throw new ValidationException(
                    "O arquivo selecionado não é um vídeo MP4 válido.");
            }

            var videoStreamIndex = ffmpeg.av_find_best_stream(
                formatContext,
                AVMediaType.AVMEDIA_TYPE_VIDEO,
                -1,
                -1,
                null,
                0);

            if (videoStreamIndex < 0)
            {
                throw new ValidationException(
                    "O arquivo não contém uma faixa de vídeo válida.");
            }

            var videoStream = formatContext->streams[videoStreamIndex];
            if (videoStream is null || videoStream->codecpar is null)
            {
                throw new ValidationException(
                    "Parâmetros do codec de vídeo indisponíveis.");
            }

            var codecpar = videoStream->codecpar;
            if (codecpar->width <= 0 || codecpar->height <= 0)
            {
                throw new ValidationException(
                    "Dimensões de vídeo inválidas no arquivo enviado.");
            }

            if (codecpar->codec_id == AVCodecID.AV_CODEC_ID_NONE)
            {
                throw new ValidationException(
                    "Codec de vídeo não reconhecido.");
            }

            var codecName = ffmpeg.avcodec_get_name(codecpar->codec_id) ?? "unknown";

            var audioStreamIndex = ffmpeg.av_find_best_stream(
                formatContext,
                AVMediaType.AVMEDIA_TYPE_AUDIO,
                -1,
                -1,
                null,
                0);

            double? durationSeconds = null;
            if (formatContext->duration > 0)
            {
                durationSeconds = formatContext->duration / (double)ffmpeg.AV_TIME_BASE;
            }
            else if (videoStream->duration > 0 && videoStream->time_base.den > 0)
            {
                durationSeconds = videoStream->duration *
                    videoStream->time_base.num /
                    (double)videoStream->time_base.den;
            }

            if (durationSeconds is <= 0)
            {
                durationSeconds = null;
            }

            _logger.LogInformation(
                "Mídia validada: format={Format}, codec={Codec}, size={Width}x{Height}, duration={Duration}s",
                formatName,
                codecName,
                codecpar->width,
                codecpar->height,
                durationSeconds);

            return new MediaProbeResult
            {
                FormatName = formatName,
                Width = codecpar->width,
                Height = codecpar->height,
                VideoCodec = codecName,
                DurationSeconds = durationSeconds,
                HasAudio = audioStreamIndex >= 0
            };
        }
        finally
        {
            if (formatContext is not null)
            {
                ffmpeg.avformat_close_input(&formatContext);
            }
        }
    }

    private static bool IsAllowedContainer(string formatName)
    {
        if (string.IsNullOrWhiteSpace(formatName))
        {
            return false;
        }

        return formatName
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Any(token => AllowedFormatTokens.Contains(token));
    }
}
