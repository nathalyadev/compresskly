using FluentValidation;

namespace CompressKly.Application.Images.Compress;

public sealed class CompressImageValidator : AbstractValidator<CompressImageCommand>
{
    public const long DefaultMaxFileSizeBytes = 25L * 1024 * 1024;
    public const int MinQuality = 1;
    public const int MaxQuality = 100;

    private static readonly string[] AllowedExtensions =
    [
        ".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff", ".avif"
    ];

    private static readonly string[] AllowedContentTypes =
    [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/bmp",
        "image/tiff",
        "image/avif",
        "application/octet-stream"
    ];

    public CompressImageValidator(long? maxFileSizeBytes = null)
    {
        var maxBytes = maxFileSizeBytes ?? DefaultMaxFileSizeBytes;

        RuleFor(x => x.FileName)
            .NotEmpty()
            .Must(HasAllowedExtension)
            .WithMessage("O arquivo enviado não é uma imagem suportada.");

        RuleFor(x => x.Size)
            .GreaterThan(0)
            .WithMessage("O arquivo de imagem é obrigatório.")
            .LessThanOrEqualTo(maxBytes)
            .WithMessage($"O arquivo excede o tamanho máximo permitido ({maxBytes / (1024 * 1024)} MB).");

        RuleFor(x => x.ContentType)
            .Must(contentType =>
                string.IsNullOrWhiteSpace(contentType) ||
                AllowedContentTypes.Contains(contentType, StringComparer.OrdinalIgnoreCase))
            .WithMessage("O tipo de conteúdo da imagem não é suportado.");

        RuleFor(x => x.Content)
            .NotNull()
            .WithMessage("O arquivo de imagem é obrigatório.");

        RuleFor(x => x.Format)
            .IsInEnum()
            .WithMessage("Formato de saída inválido. Use jpeg, png, webp ou avif.");

        RuleFor(x => x.Quality)
            .InclusiveBetween(MinQuality, MaxQuality)
            .WithMessage($"A qualidade deve estar entre {MinQuality} e {MaxQuality}.");
    }

    private static bool HasAllowedExtension(string fileName)
    {
        var extension = Path.GetExtension(fileName);
        return !string.IsNullOrWhiteSpace(extension) &&
               AllowedExtensions.Contains(extension, StringComparer.OrdinalIgnoreCase);
    }
}
