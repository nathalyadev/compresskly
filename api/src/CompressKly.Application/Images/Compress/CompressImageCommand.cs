using CompressKly.Core.Enums;

namespace CompressKly.Application.Images.Compress;

public sealed class CompressImageCommand
{
    public required Stream Content { get; init; }
    public required string FileName { get; init; }
    public required string ContentType { get; init; }
    public required long Size { get; init; }
    public required ImageOutputFormat Format { get; init; }
    public required int Quality { get; init; }
}
