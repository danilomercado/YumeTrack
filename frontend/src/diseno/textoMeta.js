// Línea chica de un título: estado y, en anime, cantidad de episodios.
export default function textoMeta({ mediaType, status, episodeCount }) {
  const esManga = mediaType?.toLowerCase() === "manga";
  if (esManga) return status === "En emisión" ? "En publicación" : (status ?? "");

  return [status, episodeCount ? `${episodeCount} eps` : null]
    .filter(Boolean)
    .join(", ");
}
