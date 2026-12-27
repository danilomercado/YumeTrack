namespace YumeTrack.Infrastructure.Services
{
    // Cómo se guardan en la base los datos de Kitsu que pueden no venir o pasarse de largo.
    internal static class TitleFields
    {
        public const int CoverImageUrlMaxLength = 1000;
        public const int TitleJaMaxLength = 300;
        private static readonly string[] ImageHosts = ["media.kitsu.app", "media.kitsu.io"];

        public static bool IsKitsuImage(string? url) =>
            Uri.TryCreate(url, UriKind.Absolute, out var uri) &&
            uri.Scheme == Uri.UriSchemeHttps &&
            ImageHosts.Contains(uri.Host);

        // "" significa "Kitsu no tiene fondo"; null queda para "todavía no se preguntó".
        // Kitsu a veces manda URLs firmadas de otro host que vencen en minutos: esas
        // no se guardan y quedan en null para volver a preguntar.
        public static string? Cover(string? url)
        {
            if (string.IsNullOrEmpty(url))
                return "";

            if (!IsKitsuImage(url))
                return null;

            return url.Length <= CoverImageUrlMaxLength ? url : "";
        }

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
