import { useState } from "react";

// Foto redonda de una persona; sin foto (o si no carga), la inicial sobre rojo.
const Cara = ({ nombre, src, clase }) => {
  const [rota, setRota] = useState(null);

  if (src && rota !== src) {
    return (
      <img
        className={clase ? `cara ${clase}` : "cara"}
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
    <i className={clase ? `cara ${clase}` : "cara"} aria-hidden="true">
      {(nombre || "?").charAt(0).toUpperCase()}
    </i>
  );
};

export default Cara;
