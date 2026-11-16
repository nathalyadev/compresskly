namespace CompressKly.Application.DTOs;

/// <summary>
/// Resultado da compressão/conversão de imagem (uso interno na aplicação).
/// </summary>
/// <param name="Content">Bytes da imagem processada.</param>
/// <param name="FileName">Nome sugerido do arquivo de saída.</param>
/// <param name="ContentType">MIME type correspondente ao formato.</param>
/// <param name="OriginalSize">Tamanho do arquivo de entrada em bytes.</param>
/// <param name="CompressedSize">Tamanho do arquivo de saída em bytes.</param>
public sealed record CompressImageResult(
    byte[] Content,
    string FileName,
    string ContentType,
    long OriginalSize,
    long CompressedSize);
