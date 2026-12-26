import { memo, useEffect, useRef } from "react";
import useCalma from "../../diseno/usarCalma";
import andarCinta from "./andarCinta";

const PALABRAS = ["アニメ", "マンガ", "夢", "レビュー", "推し", "今期"];
const VUELTAS = 6;

// Cinta de papel con palabras en japonés.
const Cinta = () => {
  const fila = useRef(null);
  const quieto = useCalma();

  useEffect(() => (quieto ? undefined : andarCinta(fila.current)), [quieto]);

  return (
    <div className="tape" aria-hidden="true">
      <div ref={fila}>
        {Array.from({ length: VUELTAS }, (_, vuelta) =>
          PALABRAS.map((palabra) => (
            <span key={`${vuelta}-${palabra}`} lang="ja">
              {palabra}
              <i />
            </span>
          )),
        )}
      </div>
    </div>
  );
};

export default memo(Cinta);
