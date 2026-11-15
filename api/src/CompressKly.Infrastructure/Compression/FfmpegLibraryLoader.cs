using FFmpeg.AutoGen;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace CompressKly.Infrastructure.Compression;

public sealed class FfmpegLibraryLoader
{
    private static readonly object Gate = new();
    private static bool _initialized;

    private readonly FfmpegOptions _options;
    private readonly ILogger<FfmpegLibraryLoader> _logger;

    public FfmpegLibraryLoader(IOptions<FfmpegOptions> options, ILogger<FfmpegLibraryLoader> logger)
    {
        _options = options.Value;
        _logger = logger;
    }

    public string BinariesDirectory { get; private set; } = string.Empty;

    public string FfmpegExecutable => Path.Combine(BinariesDirectory, "ffmpeg.exe");

    public string FfprobeExecutable => Path.Combine(BinariesDirectory, "ffprobe.exe");

    public string NativeVersion { get; private set; } = string.Empty;

    public void EnsureInitialized()
    {
        if (_initialized && !string.IsNullOrWhiteSpace(BinariesDirectory))
        {
            return;
        }

        lock (Gate)
        {
            if (_initialized && !string.IsNullOrWhiteSpace(BinariesDirectory))
            {
                return;
            }

            var binariesPath = ResolveBinariesPath(_options.BinariesPath);
            ValidateRequiredFiles(binariesPath);

            ffmpeg.RootPath = binariesPath;
            var version = ffmpeg.av_version_info() ?? string.Empty;

            if (!string.IsNullOrWhiteSpace(_options.ExpectedVersionPrefix) &&
                !version.StartsWith(_options.ExpectedVersionPrefix, StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException(
                    $"Versão FFmpeg inesperada '{version}'. Esperado prefixo '{_options.ExpectedVersionPrefix}'. " +
                    "Atualize os binários em native/ffmpeg ou o manifesto VERSION.json.");
            }

            BinariesDirectory = binariesPath;
            NativeVersion = version;
            _initialized = true;

            _logger.LogInformation(
                "FFmpeg.AutoGen inicializado (MIT). Binários LGPL em {Path}. Versão nativa: {Version}",
                binariesPath,
                version);
        }
    }

    private static string ResolveBinariesPath(string configuredPath)
    {
        if (!string.IsNullOrWhiteSpace(configuredPath))
        {
            var full = Path.GetFullPath(configuredPath);
            if (!Directory.Exists(full))
            {
                throw new DirectoryNotFoundException(
                    $"Pasta de binários FFmpeg não encontrada: {full}");
            }

            return full;
        }

        var defaultPath = Path.Combine(AppContext.BaseDirectory, "ffmpeg", "win-x64");
        if (!Directory.Exists(defaultPath))
        {
            throw new DirectoryNotFoundException(
                "Binários FFmpeg LGPL não encontrados. Execute native/ffmpeg/download-ffmpeg.ps1 " +
                $"e garanta que a pasta exista em: {defaultPath}");
        }

        return defaultPath;
    }

    private static void ValidateRequiredFiles(string binariesPath)
    {
        string[] requiredExact =
        [
            "ffmpeg.exe",
            "ffprobe.exe"
        ];

        string[] requiredPatterns =
        [
            "avutil-*.dll",
            "avcodec-*.dll",
            "avformat-*.dll",
            "avfilter-*.dll",
            "avdevice-*.dll",
            "swresample-*.dll",
            "swscale-*.dll"
        ];

        var missing = requiredExact
            .Where(name => !File.Exists(Path.Combine(binariesPath, name)))
            .Concat(requiredPatterns.Where(pattern =>
                Directory.GetFiles(binariesPath, pattern).Length == 0))
            .ToArray();

        if (missing.Length > 0)
        {
            throw new FileNotFoundException(
                "Binários FFmpeg incompletos em " + binariesPath +
                ". Ausentes: " + string.Join(", ", missing) +
                ". Execute native/ffmpeg/download-ffmpeg.ps1.");
        }
    }
}
