namespace CompressKly.Infrastructure.Compression;

internal static class ImageSignature
{
    public static bool LooksLikeSupportedImage(ReadOnlySpan<byte> header)
    {
        if (header.Length < 12)
        {
            return false;
        }

        // JPEG
        if (header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF)
        {
            return true;
        }

        // PNG
        if (header is [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, ..])
        {
            return true;
        }

        // GIF
        if (header is [0x47, 0x49, 0x46, 0x38, ..])
        {
            return true;
        }

        // BMP
        if (header[0] == (byte)'B' && header[1] == (byte)'M')
        {
            return true;
        }

        // TIFF
        if ((header[0] == 0x49 && header[1] == 0x49 && header[2] == 0x2A && header[3] == 0x00) ||
            (header[0] == 0x4D && header[1] == 0x4D && header[2] == 0x00 && header[3] == 0x2A))
        {
            return true;
        }

        // WebP: RIFF....WEBP
        if (header[0] == (byte)'R' && header[1] == (byte)'I' && header[2] == (byte)'F' && header[3] == (byte)'F' &&
            header[8] == (byte)'W' && header[9] == (byte)'E' && header[10] == (byte)'B' && header[11] == (byte)'P')
        {
            return true;
        }

        // AVIF / HEIF: ....ftyp....avif|avis|heic|heif|mif1
        if (header.Length >= 12 &&
            header[4] == (byte)'f' && header[5] == (byte)'t' && header[6] == (byte)'y' && header[7] == (byte)'p')
        {
            var brand = System.Text.Encoding.ASCII.GetString(header.Slice(8, 4));
            return brand is "avif" or "avis" or "heic" or "heif" or "mif1" or "msf1";
        }

        return false;
    }
}
