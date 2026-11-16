using CompressKly.Application.DTOs;
using CompressKly.Core.Enums;

namespace CompressKly.Application.Interfaces;

public interface IImageCompressor
{
    Task<CompressImageResult> CompressAsync(
        Stream content,
        string fileName,
        ImageOutputFormat format,
        int quality,
        CancellationToken cancellationToken = default);
}
