import { Link } from "react-router-dom";
import { Sun, Torii } from "../Art/Art";
import Logo from "../Logo/Logo";
import { useAuth } from "../../context/AuthContext";

const linkClass =
  "inline-block text-sm text-ink transition hover:translate-x-1 hover:text-ink";

const Footer = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <footer className="relative mt-16 overflow-hidden border-t-[8px] border-ink bg-sun">
      <div
        aria-hidden="true"
        className="relative h-44 overflow-hidden border-b-[5px] border-ink bg-white sm:h-60"
      >
        <img
          src="/art/great-wave.jpg"
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover grayscale contrast-150"
        />
        <Sun className="sun-rise absolute right-[16%] top-6 h-24 sm:h-36" />
        <Torii className="absolute bottom-0 right-[11%] h-24 text-ink sm:h-36" />
      </div>

      <span
        aria-hidden="true"
        className="kanji float pointer-events-none absolute -bottom-10 right-4 select-none text-[16rem] leading-none text-ink/[0.07]"
      >
        夢
      </span>

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Link to="/" className="group inline-flex items-center gap-3">
            <span
              aria-hidden="true"
              className="kanji flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-2xl leading-none text-white transition duration-200 group-hover:-rotate-6"
            >
              夢
            </span>
            <Logo className="text-2xl" />
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink">
            Llevá la cuenta de tu anime y manga, y compartí reseñas con otros
            fans.
          </p>
        </div>

        <nav aria-label="Explorar" className="flex flex-col gap-2">
          <p className="mb-1 text-sm font-bold text-ink">Explorar</p>
          <Link to="/" className={linkClass}>
            Inicio
          </Link>
          <Link to="/catalog" className={linkClass}>
            Catálogo
          </Link>
          <Link to="/feed" className={linkClass}>
            Feed de reseñas
          </Link>
          {isAuthenticated && (
            <Link to="/search" className={linkClass}>
              Buscar
            </Link>
          )}
        </nav>

        <nav aria-label="Tu cuenta" className="flex flex-col gap-2">
          <p className="mb-1 text-sm font-bold text-ink">Tu cuenta</p>
          {isAuthenticated ? (
            <>
              <Link to="/my-list" className={linkClass}>
                Mi lista
              </Link>
              <Link to="/profile" className={linkClass}>
                Mi perfil
              </Link>
              <Link to="/lists" className={linkClass}>
                Mis listas
              </Link>
              <Link to="/settings/security" className={linkClass}>
                Seguridad
              </Link>
              {user?.isAdmin && (
                <Link to="/admin/reports" className={linkClass}>
                  Denuncias
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/login" className={linkClass}>
                Ingresar
              </Link>
              <Link to="/register" className={linkClass}>
                Crear cuenta
              </Link>
            </>
          )}
        </nav>
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 pb-8 text-[13px] text-ink sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} YumeTrack</p>
        <p>
          Datos de anime y manga: Kitsu · Estampas de Hokusai y Utamaro (dominio
          público, Wikimedia Commons)
        </p>
      </div>
    </footer>
  );
};

export default Footer;
