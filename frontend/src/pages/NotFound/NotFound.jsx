import { Link } from "react-router-dom";
import PantallaTorii from "../../diseno/PantallaTorii";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const NotFound = () => {
  useDocumentTitle("Página no encontrada");

  return (
    <PantallaTorii
      titulo="Esta página no existe"
      texto="El enlace puede estar roto o la página fue movida."
    >
      <Link to="/" className="btn wh">
        Volver al inicio
      </Link>
    </PantallaTorii>
  );
};

export default NotFound;
