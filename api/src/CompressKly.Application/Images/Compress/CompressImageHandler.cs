using CompressKly.Application.DTOs;
using CompressKly.Application.Interfaces;
using FluentValidation;
using CoreValidationException = CompressKly.Core.Exceptions.ValidationException;

namespace CompressKly.Application.Images.Compress;

public sealed class CompressImageHandler
{
    private readonly IImageCompressor _compressor;
    private readonly IValidator<CompressImageCommand> _validator;

    public CompressImageHandler(
        IImageCompressor compressor,
        IValidator<CompressImageCommand> validator)
    {
        _compressor = compressor;
        _validator = validator;
    }

    public async Task<CompressImageResult> HandleAsync(
        CompressImageCommand command,
        CancellationToken cancellationToken = default)
    {
        var validation = await _validator.ValidateAsync(command, cancellationToken);
        if (!validation.IsValid)
        {
            var errors = validation.Errors
                .GroupBy(e => e.PropertyName)
                .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray());

            throw new CoreValidationException(
                validation.Errors.First().ErrorMessage,
                errors);
        }

        return await _compressor.CompressAsync(
            command.Content,
            command.FileName,
            command.Format,
            command.Quality,
            cancellationToken);
    }
}
