import Cara from "../../diseno/Cara";
import { Torii } from "../../diseno/iconos";
import useInclinacion from "../../diseno/usarInclinacion";

const Dato = ({ valor, nombre, onAbrir }) => {
  const contenido = (
    <>
      <dd>{valor}</dd>
      <dt>{nombre}</dt>
    </>
  );
  if (!onAbrir) return <div>{contenido}</div>;

  const alTeclear = (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onAbrir();
  };

  return (
    <div data-pan="segs" role="button" tabIndex={0} onClick={onAbrir} onKeyDown={alTeclear}>
      {contenido}
    </div>
  );
};

// El diseño supone nombres cortos: los largos van más chicos para no partirse.
const talla = (nombre, largo, muyLargo) =>
  nombre.length > muyLargo ? "muy" : nombre.length > largo ? "largo" : undefined;

// Cabecera roja de un perfil: tarjeta holográfica, nombre, números y acciones.
const CabeceraPerfil = ({ nombre, desde, avatarUrl, acerca, datos, children }) => {
  const inclinar = useInclinacion(16, { enPadre: true });

  return (
    <section className="pf" aria-label={`Perfil de ${nombre}`}>
      <span className="yume" lang="ja" aria-hidden="true">
        夢
      </span>
      <div className="w pfw">
        <div className="tilt">
          <div ref={inclinar} className="tcg" aria-hidden="true">
            <span className="tk" lang="ja">
              夢
            </span>
            <i className="sun" />
            <span className="tor">
              <Torii />
            </span>
            <div className="avt">
              <Cara nombre={nombre} src={avatarUrl} />
            </div>
            <div className="tb">
              <b className={talla(nombre, 8, 13)}>{nombre}</b>
              <small>{desde}</small>
            </div>
            <i className="foil" />
          </div>
        </div>
        <div className="pft">
          <h1 className={talla(nombre, 6, 11)}>{nombre}</h1>
          {acerca && <p className="acerca">{acerca}</p>}
          <dl>
            {datos.map(({ valor, nombre: rotulo, onAbrir }) => (
              <Dato key={rotulo} valor={valor} nombre={rotulo} onAbrir={onAbrir} />
            ))}
          </dl>
          <div className="btns">{children}</div>
        </div>
      </div>
    </section>
  );
};

export default CabeceraPerfil;
