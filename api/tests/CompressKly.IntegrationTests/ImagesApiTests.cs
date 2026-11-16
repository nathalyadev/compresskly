using System.Net;
using System.Net.Http.Headers;
using FluentAssertions;

namespace CompressKly.IntegrationTests;

public class ImagesApiTests : IClassFixture<CompressKlyWebApplicationFactory>
{
    private readonly HttpClient _client;

    public ImagesApiTests(CompressKlyWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Compress_WithoutFile_ShouldReturnBadRequest()
    {
        using var content = new MultipartFormDataContent
        {
            { new StringContent("webp"), "format" },
            { new StringContent("80"), "quality" }
        };

        var response = await _client.PostAsync("/api/v1/images/compress", content);
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Compress_ValidPngToWebp_ShouldReturnImage()
    {
        var binaries = ResolveBinariesPath();
        if (binaries is null)
        {
            return;
        }

        var pngPath = await CreateSourcePngAsync(binaries);
        try
        {
            await using var fileStream = File.OpenRead(pngPath);
            using var content = new MultipartFormDataContent();
            var fileContent = new StreamContent(fileStream);
            fileContent.Headers.ContentType = new MediaTypeHeaderValue("image/png");
            content.Add(fileContent, "image", "sample.png");
            content.Add(new StringContent("webp"), "format");
            content.Add(new StringContent("70"), "quality");

            var response = await _client.PostAsync("/api/v1/images/compress", content);

            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.MediaType.Should().Be("image/webp");
            var bytes = await response.Content.ReadAsByteArrayAsync();
            bytes.Length.Should().BeGreaterThan(0);
        }
        finally
        {
            File.Delete(pngPath);
        }
    }

    private static async Task<string> CreateSourcePngAsync(string binariesPath)
    {
        var output = Path.Combine(Path.GetTempPath(), $"compresskly-api-img-{Guid.NewGuid():N}.png");
        var ffmpeg = Path.Combine(binariesPath, "ffmpeg.exe");

        var start = new System.Diagnostics.ProcessStartInfo
        {
            FileName = ffmpeg,
            Arguments = $"-y -f lavfi -i color=c=red:s=48x48:d=1 -frames:v 1 \"{output}\"",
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
