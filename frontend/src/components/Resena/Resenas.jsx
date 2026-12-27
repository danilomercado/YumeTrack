import Resena from "./Resena";

// Grilla de reseñas. `invertida` pone la grande a la derecha.
export const Resenas = ({ items, invertida = false }) => (
  <div className={invertida ? "revs inv" : "revs"}>
    {items.map((item) => (
      <Resena key={`${item.userTitleId}-${item.reviewUpdatedAt}`} item={item} />
    ))}
  </div>
);

export const ResenasCargando = () => (
  <div className="revs" role="status" aria-label="Cargando reseñas">
    {[0, 1, 2].map((i) => (
      <div key={i} className="rev carga" />
    ))}
  </div>
);
