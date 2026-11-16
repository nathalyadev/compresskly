using CompressKly.Application.Images.Compress;
using CompressKly.Core.Enums;
using FluentAssertions;

namespace CompressKly.UnitTests;

public class CompressImageValidatorTests
{
    [Fact]
    public void Validate_ValidCommand_ShouldPass()
    {
        var validator = new CompressImageValidator();
        using var stream = new MemoryStream([1, 2, 3]);

        var result = validator.Validate(new CompressImageCommand
        {
            Content = stream,
            FileName = "photo.png",
            ContentType = "image/png",
            Size = 1024,
            Format = ImageOutputFormat.WebP,
            Quality = 80
        });

        result.IsValid.Should().BeTrue();
    }

    [Theory]
    [InlineData(0)]
    [InlineData(101)]
    public void Validate_InvalidQuality_ShouldFail(int quality)
    {
        var validator = new CompressImageValidator();
        using var stream = new MemoryStream([1, 2, 3]);

        var result = validator.Validate(new CompressImageCommand
        {
            Content = stream,
            FileName = "photo.png",
            ContentType = "image/png",
            Size = 1024,
            Format = ImageOutputFormat.Jpeg,
            Quality = quality
        });

        result.IsValid.Should().BeFalse();
    }

    [Fact]
    public void Validate_UnsupportedExtension_ShouldFail()
    {
        var validator = new CompressImageValidator();
        using var stream = new MemoryStream([1, 2, 3]);

        var result = validator.Validate(new CompressImageCommand
        {
            Content = stream,
            FileName = "doc.pdf",
            ContentType = "application/pdf",
            Size = 1024,
            Format = ImageOutputFormat.Png,
            Quality = 50
        });

        result.IsValid.Should().BeFalse();
    }
}
