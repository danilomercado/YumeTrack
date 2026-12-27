import { Link } from "react-router-dom";
import Cara from "./Cara";

// Fila de una persona: foto, nombre y una línea chica. `children` va a la derecha.
const Persona = ({ nombre, avatarUrl, detalle, children }) => (
  <li className="us">
    <Link to={`/profile/${nombre}`}>
      <Cara nombre={nombre} src={avatarUrl} />
      <span>
        <b>{nombre}</b>
        <small>{detalle}</small>
      </span>
    </Link>
    {children}
  </li>
);

export default Persona;
