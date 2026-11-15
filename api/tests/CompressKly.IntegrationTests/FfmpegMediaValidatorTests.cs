using CompressKly.Core.Exceptions;
using CompressKly.Infrastructure.Compression;
using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace CompressKly.IntegrationTests;

public sealed class FfmpegMediaValidatorTests
{
    [Fact]
    public void ValidateMp4_WithRealSample_ShouldAcceptContainer()
    {
        var binaries = ResolveBinariesPath();
        if (binaries is null)
        {
            return; // binários ausentes no ambiente CI sem download-ffmpeg.ps1
        }

        var sample = CreateMinimalMp4(binaries);
        try
        {
            var options = Options.Create(new FfmpegOptions
            {
                BinariesPath = binaries,
                ExpectedVersionPrefix = "n9.0"
            });

            var loader = new FfmpegLibraryLoader(options, NullLogger<FfmpegLibraryLoader>.Instance);
            var validator = new FfmpegMediaValidator(loader, NullLogger<FfmpegMediaValidator>.Instance);

            var result = validator.ValidateMp4(sample);

            result.Width.Should().BeGreaterThan(0);
            result.Height.Should().BeGreaterThan(0);
            result.FormatName.Should().ContainEquivalentOf("mp4");
            loader.NativeVersion.Should().StartWith("n9.0");
        }
        finally
        {
            if (File.Exists(sample))
            {
                File.Delete(sample);
            }
        }
    }

    [Fact]
    public void ValidateMp4_WithInvalidFile_ShouldThrowValidationException()
    {
        var binaries = ResolveBinariesPath();
        if (binaries is null)
        {
            return;
        }

        var fake = Path.Combine(Path.GetTempPath(), $"fake-{Guid.NewGuid():N}.mp4");
        File.WriteAllText(fake, "not-a-video");

        try
        {
            var options = Options.Create(new FfmpegOptions
            {
                BinariesPath = binaries,
                ExpectedVersionPrefix = "n9.0"
            });

            var loader = new FfmpegLibraryLoader(options, NullLogger<FfmpegLibraryLoader>.Instance);
            var validator = new FfmpegMediaValidator(loader, NullLogger<FfmpegMediaValidator>.Instance);

            var act = () => validator.ValidateMp4(fake);
            act.Should().Throw<ValidationException>();
        }
        finally
        {
            File.Delete(fake);
        }
    }

    private static string? ResolveBinariesPath()
    {
        var candidates = new[]
        {
            Path.Combine(AppContext.BaseDirectory, "ffmpeg", "win-x64"),
            Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "..", "native", "ffmpeg", "win-x64")),
            Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "native", "ffmpeg", "win-x64"))
        };

        return candidates.FirstOrDefault(path =>
            Directory.Exists(path) && File.Exists(Path.Combine(path, "ffmpeg.exe")));
    }

    private static string CreateMinimalMp4(string binariesPath)
    {
        var output = Path.Combine(Path.GetTempPath(), $"compresskly-smoke-{Guid.NewGuid():N}.mp4");
        var ffmpeg = Path.Combine(binariesPath, "ffmpeg.exe");

        var start = new System.Diagnostics.ProcessStartInfo
        {
            FileName = ffmpeg,
            Arguments =
                $"-y -f lavfi -i color=c=black:s=320x240:d=1 -c:v libopenh264 -b:v 200k -an \"{output}\"",
            WorkingDirectory = binariesPath,
            RedirectStandardError = true,
            RedirectStandardOutput = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        start.Environment["PATH"] = binariesPath + Path.PathSeparator + (start.Environment["PATH"] ?? string.Empty);

        using var process = System.Diagnostics.Process.Start(start)
            ?? throw new InvalidOperationException("Falha ao iniciar ffmpeg de smoke test.");

        process.WaitForExit(30_000);
        if (process.ExitCode != 0 || !File.Exists(output))
        {
            throw new InvalidOperationException("Não foi possível gerar MP4 de smoke test com libopenh264.");
        }

        return output;
    }
}
