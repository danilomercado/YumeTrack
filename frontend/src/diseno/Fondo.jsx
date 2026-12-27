import useFuentes from "./usarFuentes";

// Fondo de un título: el ancho (con trama de puntos si es chico) o, si falta, la
// portada. Acepta un título normalizado o una fila con `...ImageUrl`.
const Fondo = ({ titulo, perezosa = true }) => {
  const ancho = titulo.coverImage || titulo.coverImageUrl;
  const [src, fallar] = useFuentes([
    ancho,
    titulo.posterImageLarge,
    titulo.posterImage || titulo.posterImageUrl,
  ]);

  if (!src) {
    return (
      <span className="art sincv" aria-hidden="true">
        夢
      </span>
    );
  }

  const clase = src !== ancho ? "art sinb" : titulo.coverIsSmall ? "art trama" : "art";

  return (
    <img
      className={clase}
      src={src}
      alt=""
      loading={perezosa ? "lazy" : "eager"}
      decoding="async"
      draggable={false}
      onError={fallar}
    />
  );
};

export default Fondo;
