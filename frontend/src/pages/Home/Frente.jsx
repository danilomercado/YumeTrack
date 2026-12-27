import { memo } from "react";
import { Torii } from "../../diseno/iconos";
import { EQUIPOS, PETALOS } from "./equipos";

// Capa de adelante: torii, personajes y pétalos. El motor mueve estos nodos, así
// que no recibe props: React la dibuja una sola vez.
const Frente = () => (
  <div className="front" aria-hidden="true">
    <div className="tori">
      <Torii />
    </div>
    {EQUIPOS.flatMap((equipo, e) =>
      equipo.map(([nombre, x, alto, lado, adelante]) => {
        const src = `/characters/${nombre}.webp`;
        // Solo el primer equipo carga con la página; el motor pide el resto.
        const carga = e ? { "data-src": src } : { src, fetchPriority: "high" };
        return (
          <div
            key={nombre}
            className={e ? "ch" : "ch on"}
            data-e={e}
            data-d={lado}
            data-f={adelante}
            style={{ "--x": x, "--h": alto }}
          >
            <div>
              <img {...carga} alt="" draggable={false} />
            </div>
          </div>
        );
      }),
    )}
    <div className="pets">
      {PETALOS.map(([left, ancho, duracion, espera, deriva]) => (
        <i
          key={left}
          style={{
            left: `${left}%`,
            width: ancho,
            height: ancho * 0.8,
            "--d": `${duracion}s`,
            "--e": `${espera}s`,
            "--w": `${deriva}px`,
          }}
        />
      ))}
    </div>
  </div>
);

export default memo(Frente);
