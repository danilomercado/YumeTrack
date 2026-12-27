import { Link } from "react-router-dom";

const SinSesion = () => (
  <div className="vac">
    <p>Iniciá sesión para ver el feed de usuarios que seguís.</p>
    <Link className="btn red" to="/login">
      Ir a login
    </Link>
  </div>
);

export default SinSesion;
