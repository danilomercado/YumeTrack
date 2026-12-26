import useFuentes from "./usarFuentes";

// Portada de un título dentro de su marco; sin imagen, el recuadro con 夢.
// `como` cambia la etiqueta del marco (un botón, por ejemplo).
const Portada = ({ fuentes, alt = "", className = "cv", como = "span", ...resto }) => {
  const Marco = como;
  const [src, fallar] = useFuentes(fuentes);

  return (
    <Marco className={className} {...resto}>
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={fallar}
        />
      ) : (
        <span className="sincv" aria-hidden="true">
          夢
        </span>
      )}
    </Marco>
  );
};

export default Portada;
