namespace YumeTrack.Infrastructure.Services
{
    // Cómo se guardan en la base los datos de Kitsu que pueden no venir o pasarse de largo.
    internal static class TitleFields
    {
        public const int CoverImageUrlMaxLength = 1000;
        public const int TitleJaMaxLength = 300;

        // "" significa "Kitsu no tiene fondo"; null queda para "todavía no se preguntó".
        public static string Cover(string? url) =>
            url is { Length: <= CoverImageUrlMaxLength } ? url : "";

        public static string? Japanese(string? title)
        {
            if (title is null || title.Length <= TitleJaMaxLength)
                return title;

            // No cortar un carácter de dos unidades por la mitad.
            var length = char.IsHighSurrogate(title[TitleJaMaxLength - 1]) ? TitleJaMaxLength - 1 : TitleJaMaxLength;
            return title[..length];
        }
    }
}
