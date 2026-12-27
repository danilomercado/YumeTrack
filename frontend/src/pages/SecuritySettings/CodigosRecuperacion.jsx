// Se muestran una sola vez, al activar. No se guardan en ningún lado.
const CodigosRecuperacion = ({ codigos, onListo }) => {
  const downloadCodes = () => {
    const blob = new Blob(
      [`Códigos de recuperación de YumeTrack\n\n${codigos.join("\n")}\n`],
      { type: "text/plain" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "yumetrack-codigos-de-recuperacion.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pasos">
      <p>
        <b>Guardá tus códigos de recuperación</b>
      </p>
      <p>
        Si perdés el teléfono, cada código sirve una sola vez para entrar. No los
        vamos a mostrar de nuevo.
      </p>
      <ul className="codigos">
        {codigos.map((codigo) => (
          <li key={codigo}>
            <code>{codigo}</code>
          </li>
        ))}
      </ul>
      <div className="btns">
        <button type="button" className="btn red" onClick={downloadCodes}>
          Descargar
        </button>
        <button type="button" className="btn gl" onClick={onListo}>
          Ya los guardé
        </button>
      </div>
    </div>
  );
};

export default CodigosRecuperacion;
