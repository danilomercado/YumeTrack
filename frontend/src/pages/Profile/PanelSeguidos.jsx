import { Link } from "react-router-dom";
import Aviso from "../../diseno/Aviso";
import Cara from "../../diseno/Cara";
import Panel from "../../diseno/Panel";

const Lista = ({ seguidos, propio }) => {
  const { usuarios, error, ocupado, alternar, cerrar, reintentar } = seguidos;

  if (error) return <Aviso texto={error} onReintentar={reintentar} />;
  if (!usuarios) {
    return (
      <div className="cargas" role="status" aria-label="Cargando">
        <div className="carga" />
        <div className="carga" />
      </div>
    );
  }
  if (!usuarios.length) return <p className="vac">No hay usuarios.</p>;

  return (
    <ul className="usl">
      {usuarios.map((persona) => (
        <li key={persona.id} className="us">
          <Link to={`/profile/${persona.userName}`} onClick={cerrar}>
            <Cara nombre={persona.userName} src={persona.avatarUrl} />
            <span>
              <b>{persona.userName}</b>
              <small>{persona.bio || "Sin biografía"}</small>
            </span>
          </Link>
          {persona.userName?.toLowerCase() !== propio?.toLowerCase() && (
            <button
              type="button"
              className={`btn fol ${persona.isFollowing ? "gl" : "wh"}`}
              aria-pressed={persona.isFollowing}
              disabled={ocupado === persona.id}
              onClick={() => alternar(persona)}
            >
              {persona.isFollowing ? "Siguiendo" : "+ Seguir"}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
};

const PanelSeguidos = ({ seguidos, propio }) => (
  <Panel
    abierto={seguidos.abierto}
    variante="segs"
    titulo={seguidos.titulo}
    onCerrar={seguidos.cerrar}
  >
    <Lista seguidos={seguidos} propio={propio} />
  </Panel>
);

export default PanelSeguidos;
