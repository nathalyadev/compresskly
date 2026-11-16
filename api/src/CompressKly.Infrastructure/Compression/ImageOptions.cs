namespace CompressKly.Infrastructure.Compression;

public sealed class ImageOptions
{
    public const string SectionName = "Images";

    public int MaxFileSizeMb { get; set; } = 25;

    /// <summary>
    /// Limite de megapixels para mitigar decompression bombs.
    /// </summary>
    public int MaxMegapixels { get; set; } = 40;
}
