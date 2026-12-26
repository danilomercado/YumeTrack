using System.Buffers.Binary;

namespace YumeTrack.Infrastructure.Services
{
    // Lee ancho y alto de la cabecera de una imagen (PNG, JPEG o WebP) a partir
    // de sus primeros bytes. Si están cortados o no son una imagen, devuelve null.
    public static class ImageSizeReader
    {
        private static ReadOnlySpan<byte> PngSignature => [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];

        public static (int Width, int Height)? TryRead(ReadOnlySpan<byte> bytes)
        {
            var size = ReadPng(bytes) ?? ReadJpeg(bytes) ?? ReadWebp(bytes);
            return size is { Width: > 0, Height: > 0 } ? size : null;
        }

        private static (int Width, int Height)? ReadPng(ReadOnlySpan<byte> bytes)
        {
            if (bytes.Length < 24 || !bytes.StartsWith(PngSignature) || !bytes[12..16].SequenceEqual("IHDR"u8))
                return null;

            return (BinaryPrimitives.ReadInt32BigEndian(bytes[16..]), BinaryPrimitives.ReadInt32BigEndian(bytes[20..]));
        }

        private static (int Width, int Height)? ReadJpeg(ReadOnlySpan<byte> bytes)
        {
            if (bytes.Length < 2 || bytes[0] != 0xFF || bytes[1] != 0xD8)
                return null;

            // Se salta de marcador en marcador hasta el SOF; cada vuelta avanza.
            var position = 2;
            while (position + 4 <= bytes.Length && bytes[position] == 0xFF)
            {
                var marker = bytes[position + 1];

                if (marker == 0xFF)
                {
                    position++;
                    continue;
                }

                if (marker is 0x01 or (>= 0xD0 and <= 0xD7))
                {
                    position += 2;
                    continue;
                }

                var length = BinaryPrimitives.ReadUInt16BigEndian(bytes[(position + 2)..]);

                if (marker is 0xD9 or 0xDA || length < 2)
                    return null;

                if (marker is >= 0xC0 and <= 0xCF and not (0xC4 or 0xC8 or 0xCC))
                {
                    if (position + 9 > bytes.Length)
                        return null;

                    return (BinaryPrimitives.ReadUInt16BigEndian(bytes[(position + 7)..]),
                        BinaryPrimitives.ReadUInt16BigEndian(bytes[(position + 5)..]));
                }

                position += 2 + length;
            }

            return null;
        }

        private static (int Width, int Height)? ReadWebp(ReadOnlySpan<byte> bytes)
        {
            if (bytes.Length < 30 || !bytes.StartsWith("RIFF"u8) || !bytes[8..12].SequenceEqual("WEBP"u8))
                return null;

            var chunk = bytes[12..16];

            if (chunk.SequenceEqual("VP8X"u8))
                return (1 + ReadUInt24(bytes[24..]), 1 + ReadUInt24(bytes[27..]));

            if (chunk.SequenceEqual("VP8 "u8) && bytes[23..26].SequenceEqual(new byte[] { 0x9D, 0x01, 0x2A }))
                return (BinaryPrimitives.ReadUInt16LittleEndian(bytes[26..]) & 0x3FFF,
                    BinaryPrimitives.ReadUInt16LittleEndian(bytes[28..]) & 0x3FFF);

            if (chunk.SequenceEqual("VP8L"u8) && bytes[20] == 0x2F)
            {
                var bits = BinaryPrimitives.ReadUInt32LittleEndian(bytes[21..]);
                return (1 + (int)(bits & 0x3FFF), 1 + (int)((bits >> 14) & 0x3FFF));
            }

            return null;
        }

        private static int ReadUInt24(ReadOnlySpan<byte> bytes) => bytes[0] | (bytes[1] << 8) | (bytes[2] << 16);
    }
}
