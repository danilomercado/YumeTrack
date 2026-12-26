import { memo, useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import useCalma from "../../diseno/usarCalma";
import cruzarTorii from "./cruzarTorii";
import Destacado from "./Destacado";
import Frente from "./Frente";
import moverDestacado from "./moverDestacado";

// El torii con sus personajes y, detrás del sol, el destacado. No espera a la
// API: sin títulos, el destacado es solo el fondo oscuro. Los motores arrancan
// acá y no se reinician cruce ni equipos cuando llegan los datos.
const Escena = ({ destacados, onAbrir }) => {
  const gate = useRef(null);
  const destacado = useRef(null);
  const vista = useRef(false);
  const quieto = useCalma();

  // Va antes que el cruce, que le avisa cuándo quedó a la vista.
  useLayoutEffect(() => {
    const motor = moverDestacado(gate.current.querySelector(".spot"));
    motor.ver(vista.current);
    destacado.current = motor;
    return () => {
      motor.limpiar();
      destacado.current = null;
    };
  }, [destacados, quieto]);

  useLayoutEffect(() => {
    const limpiar = cruzarTorii(gate.current, {
      alVer: (v) => {
        vista.current = v;
        destacado.current?.ver(v);
      },
    });
    return () => {
      limpiar();
      vista.current = false;
    };
  }, [quieto]);

  return (
    <section className="gate" ref={gate}>
      <div className="stage">
        <div className="hero">
          <span className="yume" lang="ja" aria-hidden="true">
            夢
          </span>
          <i className="sun" />
        </div>
        <Destacado titulos={destacados} onAbrir={onAbrir} />
        <Frente />
        <div className="w copy">
          <h1>Tu anime y manga, al día.</h1>
          <p>Descubrí títulos, llevá tu progreso al día y compartí reseñas con otros fans.</p>
          <div className="btns">
            <Link to="/catalog" className="btn wh">
              Explorar catálogo
            </Link>
            <Link to="/search" className="btn bk">
              Buscar títulos
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(Escena);
