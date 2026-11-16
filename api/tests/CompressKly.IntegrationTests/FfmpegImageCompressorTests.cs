using CompressKly.Core.Enums;
using CompressKly.Core.Exceptions;
using CompressKly.Infrastructure.Compression;
using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace CompressKly.IntegrationTests;

public sealed class FfmpegImageCompressorTests
{
    [Fact]
    public async Task CompressAsync_PngToWebp_ShouldReturnImageBytes()
    {
        var binaries = ResolveBinariesPath();
        if (binaries is null)
        {
            return;
        }

        var sourcePng = await CreateSourcePngAsync(binaries);
        try
        {
            await using var input = File.OpenRead(sourcePng);
            var compressor = CreateCompressor(binaries);

            var result = await compressor.CompressAsync(
                input,
                "sample.png",
                ImageOutputFormat.WebP,
                quality: 75);

            result.ContentType.Should().Be("image/webp");
            result.FileName.Should().EndWith(".webp");
            result.Content.Length.Should().BeGreaterThan(0);
            result.CompressedSize.Should().Be(result.Content.Length);
        }
        finally
        {
            File.Delete(sourcePng);
        }
    }

    [Fact]
    public async Task CompressAsync_InvalidBytes_ShouldThrowValidationException()
    {
        var binaries = ResolveBinariesPath();
        if (binaries is null)
        {
            return;
        }

        await using var input = new MemoryStream("not-an-image"u8.ToArray());
        var compressor = CreateCompressor(binaries);

        var act = async () => await compressor.CompressAsync(
            input,
            "fake.png",
            ImageOutputFormat.Jpeg,
            quality: 80);

        await act.Should().ThrowAsync<ValidationException>();
    }

    private static FfmpegImageCompressor CreateCompressor(string binaries)
    {
        var ffmpegOptions = Options.Create(new FfmpegOptions
        {
            BinariesPath = binaries,
            ExpectedVersionPrefix = "n9.0"
        });

        var imageOptions = Options.Create(new ImageOptions
        {
            MaxMegapixels = 40
        });

        var loader = new FfmpegLibraryLoader(ffmpegOptions, NullLogger<FfmpegLibraryLoader>.Instance);
        var validator = new FfmpegImageValidator(loader, imageOptions, NullLogger<FfmpegImageValidator>.Instance);
        return new FfmpegImageCompressor(loader, validator, NullLogger<FfmpegImageCompressor>.Instance);
    }

    private static async Task<string> CreateSourcePngAsync(string binariesPath)
    {
        var output = Path.Combine(Path.GetTempPath(), $"compresskly-img-{Guid.NewGuid():N}.png");
        var ffmpeg = Path.Combine(binariesPath, "ffmpeg.exe");

        var start = new System.Diagnostics.ProcessStartInfo
        {
            FileName = ffmpeg,
            Arguments = $"-y -f lavfi -i color=c=blue:s=64x64:d=1 -frames:v 1 \"{output}\"",
            WorkingDirectory = binariesPath,
            RedirectStandardError = true,
            RedirectStandardOutput = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        start.Environment["PATH"] = binariesPath + Path.PathSeparator + (start.Environment["PATH"] ?? string.Empty);

        using var process = System.Diagnostics.Process.Start(start)
            ?? throw new InvalidOperationException("Falha ao gerar PNG de teste.");

        await process.WaitForExitAsync();
        if (process.ExitCode != 0 || !File.Exists(output))
        {
            throw new InvalidOperationException("Não foi possível gerar PNG de teste.");
        }

        return output;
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
}
