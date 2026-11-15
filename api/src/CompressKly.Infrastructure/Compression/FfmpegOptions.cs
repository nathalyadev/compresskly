namespace CompressKly.Infrastructure.Compression;

public sealed class FfmpegOptions
{
    public const string SectionName = "Ffmpeg";

    /// <summary>
    /// Pasta com DLLs/EXEs FFmpeg LGPL. Vazio = <c>{BaseDirectory}/ffmpeg/win-x64</c>.
    /// </summary>
    public string BinariesPath { get; set; } = string.Empty;

    /// <summary>
    /// Versão esperada dos binários (deve coincidir com native/ffmpeg/VERSION.json).
    /// </summary>
    public string ExpectedVersionPrefix { get; set; } = "n9.0";

    /// <summary>
    /// Encoder de vídeo LGPL (libopenh264 nos builds BtbN lgpl-shared).
    /// </summary>
    public string VideoEncoder { get; set; } = "libopenh264";
}
