namespace CompressKly.Infrastructure.Compression;

/// <summary>
/// Arquivos temporários isolados por operação, sempre removidos ao descartar.
/// </summary>
internal sealed class TempFileSession : IAsyncDisposable, IDisposable
{
    private readonly string _directory;
    private bool _disposed;

    private TempFileSession(string directory)
    {
        _directory = directory;
    }

    public static TempFileSession Create(string prefix)
    {
        var directory = Path.Combine(
            Path.GetTempPath(),
            "compresskly",
            $"{prefix}-{Guid.NewGuid():N}");

        Directory.CreateDirectory(directory);
        return new TempFileSession(directory);
    }

    public string CreatePath(string fileName) => Path.Combine(_directory, fileName);

    public void Dispose()
    {
        if (_disposed)
        {
            return;
        }

        _disposed = true;
        TryDeleteDirectory();
    }

    public ValueTask DisposeAsync()
    {
        Dispose();
        return ValueTask.CompletedTask;
    }

    private void TryDeleteDirectory()
    {
        try
        {
            if (Directory.Exists(_directory))
            {
                Directory.Delete(_directory, recursive: true);
            }
        }
        catch
        {
            // ignore cleanup races
        }
    }
}
