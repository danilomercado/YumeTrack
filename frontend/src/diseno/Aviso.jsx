// Vacío o error adentro de la ficha; con `onReintentar` es un error.
const Aviso = ({ texto, onReintentar }) => (
  <div className="vac" role={onReintentar ? "alert" : undefined}>
    <p>{texto}</p>
    {onReintentar && (
      <button type="button" className="btn gl" onClick={onReintentar}>
        Reintentar
      </button>
    )}
  </div>
);

export default Aviso;
