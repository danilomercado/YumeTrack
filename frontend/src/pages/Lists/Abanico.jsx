// Hasta cuatro portadas abiertas en abanico; con menos, quedan centradas.
const Abanico = ({ portadas }) => {
  const vistas = portadas.filter(Boolean).slice(0, 4);

  return (
    <span className="aba">
      {vistas.length ? (
        vistas.map((portada, i) => (
          <span key={portada} className="cv" style={{ "--i": i + (4 - vistas.length) / 2 }}>
            <img src={portada} alt="" loading="lazy" decoding="async" draggable={false} />
          </span>
        ))
      ) : (
        <span className="sincv" aria-hidden="true">
          夢
        </span>
      )}
    </span>
  );
};

export default Abanico;
