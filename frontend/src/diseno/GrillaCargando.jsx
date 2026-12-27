// Cajas apagadas con la forma de la grilla de títulos (o de tomos).
const GrillaCargando = ({ etiqueta = "Cargando", tomos = false, cuantas = 10 }) => (
  <div className={tomos ? "gr g5 bks" : "gr g5"} role="status" aria-label={etiqueta}>
    {Array.from({ length: cuantas }, (_, i) => (
      <div key={i} className={tomos ? "book" : "card"}>
        <span className={tomos ? "bk3 carga" : "cv carga"} />
      </div>
    ))}
  </div>
);

export default GrillaCargando;
