import { useState } from "react";

// Caja para comentar o responder. El texto se conserva si el envío falla.
const FormComentario = ({ respondiendoA, enviando, onEnviar, onCancelar }) => {
  const [texto, setTexto] = useState("");

  const enviar = async (event) => {
    event.preventDefault();
    if (!texto.trim() || enviando) return;
    if (await onEnviar(texto)) setTexto("");
  };

  return (
    <>
      {respondiendoA && (
        <p className="nota respuesta">
          Respondiendo a <b>{respondiendoA}</b>
          <button type="button" aria-label="Cancelar respuesta" onClick={onCancelar}>
            ✕
          </button>
        </p>
      )}
      <form className="snd" onSubmit={enviar}>
        <input
          aria-label={respondiendoA ? "Tu respuesta" : "Tu comentario"}
          placeholder={respondiendoA ? "Escribí tu respuesta..." : "Escribí un comentario..."}
          maxLength={1000}
          autoFocus={Boolean(respondiendoA)}
          value={texto}
          disabled={enviando}
          onChange={(event) => setTexto(event.target.value)}
        />
        <button type="submit" className="btn red" disabled={enviando}>
          Enviar
        </button>
      </form>
    </>
  );
};

export default FormComentario;
