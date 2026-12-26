import useFuentes from "./usarFuentes";

// Portada de un título dentro de su marco; sin imagen, el recuadro con 夢.
const Portada = ({ fuentes, alt = "", className = "cv" }) => {
  const [src, fallar] = useFuentes(fuentes);

  return (
    <span className={className}>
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
    </span>
  );
};

export default Portada;
