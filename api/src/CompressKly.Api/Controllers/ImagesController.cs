using CompressKly.Application.Images.Compress;
using CompressKly.Core.Enums;
using CompressKly.Core.Interfaces.Notifications;
using Microsoft.AspNetCore.Mvc;
using ValidationException = CompressKly.Core.Exceptions.ValidationException;

namespace CompressKly.Api.Controllers;

/// <summary>
/// Compressão e conversão de imagens (JPEG, PNG, WebP, AVIF).
/// </summary>
[ApiController]
[Route("api/v1/images")]
[Tags("Images")]
public sealed class ImagesController(
    CompressImageHandler compressHandler,
    INotifier notifier) : MainController(notifier)
{
    /// <summary>
    /// Comprime e/ou converte uma imagem, retornando o arquivo processado.
    /// </summary>
    /// <remarks>
    /// Envie a imagem em <c>multipart/form-data</c>.
    /// Formatos de saída: <c>jpeg</c>, <c>png</c>, <c>webp</c>, <c>avif</c>.
    /// Qualidade: 1–100 (interpretada conforme o formato).
    /// O limite de tamanho segue <c>Images:MaxFileSizeMb</c> (padrão 25 MB).
    /// </remarks>
    /// <param name="image">Arquivo de imagem de entrada.</param>
    /// <param name="format">Formato de saída desejado.</param>
    /// <param name="quality">Nível de qualidade (1–100). Padrão: 80.</param>
    /// <param name="cancellationToken">Token de cancelamento da requisição.</param>
    /// <response code="200">Imagem processada (binário com Content-Type do formato).</response>
    /// <response code="400">Arquivo, formato ou qualidade inválidos.</response>
    /// <response code="422">Falha ao processar a imagem.</response>
    [HttpPost("compress")]
    [Consumes("multipart/form-data")]
    [Produces("image/jpeg", "image/png", "image/webp", "image/avif")]
    [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(OpenApi.ApiErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(OpenApi.ApiErrorResponse), StatusCodes.Status422UnprocessableEntity)]
    [RequestSizeLimit(26_214_400)]
    [RequestFormLimits(MultipartBodyLengthLimit = 26_214_400)]
    public async Task<IActionResult> Compress(
        IFormFile image,
        [FromForm] string format = "webp",
        [FromForm] int quality = 80,
        CancellationToken cancellationToken = default)
    {
        if (image is null)
        {
            throw new ValidationException("O arquivo de imagem é obrigatório.");
        }

        if (!TryParseFormat(format, out var outputFormat))
        {
            throw new ValidationException(
                "Formato de saída inválido. Use jpeg, png, webp ou avif.");
        }

        await using var stream = image.OpenReadStream();

        var result = await compressHandler.HandleAsync(
            new CompressImageCommand
            {
                Content = stream,
                FileName = image.FileName,
                ContentType = image.ContentType ?? string.Empty,
                Size = image.Length,
                Format = outputFormat,
                Quality = quality
            },
            cancellationToken);

        Response.Headers.Append("X-Original-Size", result.OriginalSize.ToString());
        Response.Headers.Append("X-Compressed-Size", result.CompressedSize.ToString());

        return File(result.Content, result.ContentType, result.FileName);
    }

    private static bool TryParseFormat(string? value, out ImageOutputFormat format)
    {
        format = ImageOutputFormat.WebP;

        if (string.IsNullOrWhiteSpace(value))
        {
            return false;
        }

        var normalized = value.Trim().ToLowerInvariant();
        switch (normalized)
        {
            case "jpg":
            case "jpeg":
                format = ImageOutputFormat.Jpeg;
                return true;
            case "png":
                format = ImageOutputFormat.Png;
                return true;
            case "webp":
                format = ImageOutputFormat.WebP;
                return true;
            case "avif":
                format = ImageOutputFormat.Avif;
                return true;
            default:
                return Enum.TryParse(normalized, ignoreCase: true, out format);
        }
    }
}
