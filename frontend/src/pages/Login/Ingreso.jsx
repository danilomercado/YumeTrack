import { useLocation } from "react-router-dom";
import AuthShell from "../../components/AuthShell/AuthShell";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import Register from "../Register/Register";
import Login from "./Login";

// Un solo componente para /login y /register: así el cambio de personajes se anima.
const Ingreso = () => {
  const alta = /^\/register\/?$/i.test(useLocation().pathname);
  useDocumentTitle(alta ? "Crear cuenta" : "Iniciar sesión");

  return (
    <AuthShell alta={alta}>
      <Login activo={!alta} />
      <Register activo={alta} />
    </AuthShell>
  );
};

export default Ingreso;
