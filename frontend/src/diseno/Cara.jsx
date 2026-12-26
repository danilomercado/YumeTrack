import { useState } from "react";

// Foto redonda de una persona; sin foto (o si no carga), la inicial sobre rojo.
const Cara = ({ nombre, src }) => {
  const [rota, setRota] = useState(null);

  if (src && rota !== src) {
    return (
      <img
        className="cara"
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setRota(src)}
      />
    );
  }

  return (
    <i className="cara" aria-hidden="true">
      {(nombre || "?").charAt(0).toUpperCase()}
    </i>
  );
};

export default Cara;
