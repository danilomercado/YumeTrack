import { Torii } from "./iconos";

// La escena del torii: 夢, sol, torii y lo que se le ponga adelante. Es dibujo.
const Escenario = ({ children }) => (
  <div className="esc" aria-hidden="true">
    <span className="yume" lang="ja">
      夢
    </span>
    <i className="sun" />
    <div className="tori">
      <Torii />
    </div>
    {children}
  </div>
);

export default Escenario;
