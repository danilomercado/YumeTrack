// yume.css le puso un nombre corto a la clase de Edward.
const CLASES = { edward: "edw" };

// Cabecera roja en diagonal con kanji gigante y personaje.
const Encabezado = ({ kanji, titulo, texto, personaje }) => (
  <section className="ban">
    <span className="ka kb" lang="ja" aria-hidden="true">
      {kanji}
    </span>
    <div className={`bp ${CLASES[personaje] ?? personaje}`} aria-hidden="true">
      <img src={`/characters/${personaje}.webp`} alt="" decoding="async" draggable={false} />
    </div>
    <div className="w">
      <h1>{titulo}</h1>
      {texto && <p>{texto}</p>}
    </div>
  </section>
);

export default Encabezado;
