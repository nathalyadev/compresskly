namespace CompressKly.Application.Interfaces;

public interface IImageFileValidator
{
    /// <summary>
    /// Valida se o arquivo é uma imagem suportada e íntegra, antes do processamento.
    /// </summary>
    void ValidateImage(string inputPath);
}
