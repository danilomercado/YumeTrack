import { Link } from "react-router-dom";
import Escenario from "../../diseno/Escenario";

const Personaje = ({ nombre }) => (
  <img src={`/characters/${nombre}.webp`} alt="" decoding="async" draggable={false} />
);

// Marco del ingreso, el registro y la contraseña: la escena a un lado y el
// formulario al otro. `alta` cambia el par de personajes por el del registro.
const AuthShell = ({ alta = false, children }) => (
  <main className="yt">
    <section className={alta ? "ing alta" : "ing"}>
      <Escenario>
        <div className="par a">
          <Personaje nombre="gojo" />
          <Personaje nombre="itachi" />
        </div>
        <div className="par b">
          <Personaje nombre="gon" />
          <Personaje nombre="narutito" />
        </div>
      </Escenario>

      <div className="cja">
        <Link to="/" className="logo">
          <i lang="ja" aria-hidden="true">
            夢
          </i>
          <span>YumeTrack</span>
        </Link>
        {children}
      </div>
    </section>
  </main>
);

export default AuthShell;
