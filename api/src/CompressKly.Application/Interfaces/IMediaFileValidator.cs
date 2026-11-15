namespace CompressKly.Application.Interfaces;

public interface IMediaFileValidator
{
    /// <summary>
    /// Valida se o arquivo é um MP4 íntegro com stream de vídeo, antes do processamento.
    /// </summary>
    void ValidateMp4(string inputPath);
}
