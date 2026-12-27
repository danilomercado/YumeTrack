import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Torii } from "../../diseno/iconos";

const Footer = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="yt">
      <footer className="ft">
        <div className="ola" aria-hidden="true">
          <img src="/art/wave.webp" alt="" loading="lazy" decoding="async" />
          <i className="sol" />
          <span className="tor">
            <Torii />
          </span>
        </div>

        <div className="w fg">
          <div>
            <Link to="/" className="logo">
              <i lang="ja" aria-hidden="true">
                夢
              </i>
              <span>YumeTrack</span>
            </Link>
            <p>Llevá la cuenta de tu anime y manga, y compartí reseñas con otros fans.</p>
          </div>

          <div role="navigation" aria-label="Explorar">
            <b>Explorar</b>
            <Link to="/">Inicio</Link>
            <Link to="/catalog">Catálogo</Link>
            <Link to="/feed">Feed de reseñas</Link>
            {isAuthenticated && <Link to="/search">Buscar</Link>}
          </div>

          <div role="navigation" aria-label="Tu cuenta">
            <b>Tu cuenta</b>
            {isAuthenticated ? (
              <>
                <Link to="/my-list">Mi lista</Link>
                <Link to="/profile">Mi perfil</Link>
                <Link to="/lists">Mis listas</Link>
                <Link to="/settings/security">Seguridad</Link>
                {user?.isAdmin && <Link to="/admin/reports">Denuncias</Link>}
                {/* En la compu ya está en el menú de arriba. */}
                <button type="button" className="salir" onClick={handleLogout}>
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Ingresar</Link>
                <Link to="/register">Crear cuenta</Link>
              </>
            )}
          </div>
        </div>

        <p className="w cr">
          © {new Date().getFullYear()} YumeTrack. Datos de anime y manga: Kitsu.
          Estampa de Hokusai, dominio público.
        </p>
      </footer>
    </div>
  );
};

export default Footer;
