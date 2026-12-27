import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Cara from "../../diseno/Cara";
import { Campana } from "../../diseno/iconos";
import Indicador from "../../diseno/Indicador";
import calma from "../../diseno/calma";
import Notificaciones from "./Notificaciones";
import {
  getNotificationsRequest,
  getUnreadCountRequest,
  markAllReadRequest,
} from "../../services/notificationService";

const UNREAD_POLL_MS = 60000;

const INICIO = ["/", "家", "Inicio"];
const FEED = ["/feed", "声", "Feed"];
const CATALOGO = ["/catalog", "図", "Catálogo"];
const CON_SESION = [
  INICIO,
  ["/search", "探", "Buscar"],
  FEED,
  CATALOGO,
  ["/my-list", "記", "Mi lista"],
  ["/lists", "集", "Listas"],
];
const SIN_SESION = [INICIO, FEED, CATALOGO];
const PESTANA_INGRESAR = ["/login", "入", "Ingresar"];

const Enlaces = ({ items }) =>
  items.map(([to, kanji, texto]) => (
    <NavLink key={to} to={to} end={to === "/"}>
      <b lang="ja" aria-hidden="true">
        {kanji}
      </b>
      <span>{texto}</span>
    </NavLink>
  ));

const Navbar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthenticated, user, logout } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const loadCount = async () => {
      try {
        setUnreadCount(await getUnreadCountRequest());
      } catch (error) {
        console.error(error);
      }
    };

    loadCount();

    const intervalId = setInterval(() => {
      if (!document.hidden) loadCount();
    }, UNREAD_POLL_MS);

    return () => clearInterval(intervalId);
  }, [isAuthenticated]);

  useEffect(() => {
    setOpen(false);
  }, [pathname, isAuthenticated]);

  const openNotifications = async () => {
    try {
      setOpen(true);
      setLoading(true);

      const data = await getNotificationsRequest();
      setNotifications(data || []);

      await markAllReadRequest();
      setUnreadCount(0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Cualquier link o botón del menú lleva arriba, esté donde esté la página.
  const scrollToTop = (event) => {
    if (event.target.closest("a, button")) {
      window.scrollTo({ top: 0, behavior: calma() ? "auto" : "smooth" });
    }
  };

  const items = isAuthenticated ? CON_SESION : SIN_SESION;
  const pestanas = isAuthenticated ? items : [...items, PESTANA_INGRESAR];
  const seccion = `${isAuthenticated} ${pathname}`;

  return (
    <div className="yt">
      <header className="nav glass" onClick={scrollToTop}>
        <Link to="/" className="logo">
          <i lang="ja" aria-hidden="true">
            夢
          </i>
          <span>YumeTrack</span>
        </Link>

        <nav className="ln" aria-label="Principal">
          <Indicador clave={seccion} />
          <Enlaces items={items} />
        </nav>

        <div className="nr">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                className="ib"
                aria-label={
                  unreadCount > 0
                    ? `Notificaciones, ${unreadCount} sin leer`
                    : "Notificaciones"
                }
                aria-expanded={open}
                onClick={openNotifications}
              >
                <Campana />
                {unreadCount > 0 && <em>{unreadCount > 99 ? "99+" : unreadCount}</em>}
              </button>
              <NavLink
                to="/profile"
                className="me"
                aria-label={user?.userName ? `Perfil de ${user.userName}` : "Perfil"}
              >
                <Cara nombre={user?.userName || "P"} src={user?.avatarUrl} />
                <span>{user?.userName || "Perfil"}</span>
              </NavLink>
              <button type="button" className="out" onClick={handleLogout}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="out">
                Ingresar
              </Link>
              <Link to="/register" className="btn red">
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </header>

      <nav className="tabbar glass" aria-label="Secciones" onClick={scrollToTop}>
        <Indicador clave={seccion} />
        <Enlaces items={pestanas} />
      </nav>

      <Notificaciones
        abierto={open}
        loading={loading}
        notifications={notifications}
        onCerrar={() => setOpen(false)}
      />
    </div>
  );
};

export default Navbar;
