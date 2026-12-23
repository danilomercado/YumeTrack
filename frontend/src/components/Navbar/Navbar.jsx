import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../Logo/Logo";
import UserAvatar from "../UserAvatar/UserAvatar";
import { useChat } from "../../context/ChatContext";
import {
  getNotificationsRequest,
  getUnreadCountRequest,
  markAllReadRequest,
} from "../../services/notificationService";
import { formatRelativeTime } from "../../utils/formatRelativeTime";

const UNREAD_POLL_MS = 60000;

const mobileLinkClass = ({ isActive }) =>
  `block rounded-xl px-4 py-3 font-bold ${isActive ? "bg-sun" : "hover:bg-mist"}`;

const NAV_KANJI = {
  "/": "家",
  "/search": "探",
  "/feed": "声",
  "/catalog": "図",
  "/my-list": "記",
  "/lists": "集",
};

const NOTIFICATION_TEXT = {
  follow: "te siguió",
  review_comment: "comentó tu reseña",
  comment_reply: "respondió tu comentario",
  review_like: "le dio like a tu reseña",
  chat_message: "te mandó un mensaje",
};

const notificationLink = (n) => {
  if (n.type === "follow") return `/profile/${n.actorUserName}`;
  if (n.userTitleId) return `/reviews/${n.userTitleId}`;
  return "#";
};

const navLinkClass = ({ isActive }) =>
  `flex min-h-11 items-center border-b-[5px] px-1 pt-[5px] font-extrabold hover:text-accent ${
    isActive ? "border-ink" : "border-transparent"
  }`;

const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { openChat } = useChat();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const notificationsRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadCount = async () => {
      try {
        const count = await getUnreadCountRequest();
        setUnreadCount(count);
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
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleNotifications = async () => {
    if (open) {
      setOpen(false);
      return;
    }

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

  // Cualquier link o botón del header lleva arriba, esté donde esté la página.
  const handleHeaderClick = (event) => {
    if (event.target.closest("a, button")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const renderNavItem = (to, label) => (
    <NavLink to={to} end={to === "/"} className={navLinkClass}>
      <span className="flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="manga hidden text-base text-accent xl:inline"
        >
          {NAV_KANJI[to]}
        </span>
        {label}
      </span>
    </NavLink>
  );

  return (
    <header
      onClick={handleHeaderClick}
      className="sticky top-0 z-50 border-b-[5px] border-ink bg-white px-4 pt-[env(safe-area-inset-top)] sm:px-6 lg:px-8"
    >
      <div
        className={`header-bar mx-auto flex max-w-7xl items-center justify-between ${
          scrolled ? "h-14" : "h-[4.5rem]"
        }`}
      >
        {/* LOGO */}
        <Link
          to="/"
          aria-label="YumeTrack, ir al inicio"
          className="group flex items-center gap-3"
        >
          <span
            aria-hidden="true"
            className="stamp-in manga flex h-10 w-10 items-center justify-center border-4 border-ink bg-sun text-xl leading-none group-hover:-rotate-12"
          >
            夢
          </span>
          <Logo className="text-xl max-[420px]:hidden sm:text-2xl" />
        </Link>

        {isAuthenticated ? (
          <>
            {/* NAV DESKTOP */}
            <nav className="hidden items-center gap-4 lg:flex xl:gap-7">
              {renderNavItem("/", "Inicio")}
              {renderNavItem("/search", "Buscar")}
              {renderNavItem("/feed", "Feed")}
              {renderNavItem("/catalog", "Catálogo")}
              {renderNavItem("/my-list", "Mi lista")}
              {renderNavItem("/lists", "Listas")}
            </nav>

            {/* RIGHT SIDE */}
            <div
              className="relative flex items-center gap-3"
              ref={notificationsRef}
            >
              {/* NOTIFICATIONS */}
              <button
                type="button"
                onClick={toggleNotifications}
                className="relative flex h-11 w-11 items-center justify-center rounded-full bg-mist text-ink transition hover:bg-sun"
                aria-label="Abrir notificaciones"
                aria-expanded={open}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className={`h-5 w-5 ${unreadCount > 0 ? "bell-ring" : ""}`}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
                  />
                </svg>

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-accent px-1.5 text-[13px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {/* DROPDOWN */}
              {open && (
                <div className="pop-in pop-in-origin-tr absolute right-0 top-14 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border-4 border-ink bg-white">
                  <div className="flex items-center justify-between   px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        Notificaciones
                      </p>
                      <p className="text-[13px] text-ink-soft">
                        Actividad reciente de tu cuenta
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="rounded-xl bg-mist px-2.5 py-1 text-[13px] text-ink-soft transition hover:bg-sun hover:text-ink"
                    >
                      Cerrar
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto p-3">
                    {loading ? (
                      <div className="space-y-3">
                        {Array.from({ length: 3 }).map((_, index) => (
                          <div
                            key={index}
                            className="animate-pulse rounded-2xl bg-mist p-3"
                          >
                            <div className="mb-2 h-4 w-32 rounded bg-ink/10" />
                            <div className="h-3 w-24 rounded bg-ink/10" />
                          </div>
                        ))}
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="rounded-2xl bg-mist p-4 text-sm text-ink-soft">
                        No tenés notificaciones por ahora.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {notifications.map((n) => {
                          const content = (
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-white">
                                {n.actorUserName?.charAt(0)?.toUpperCase() ||
                                  "U"}
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm text-ink">
                                  <span className="font-semibold">
                                    {n.actorUserName}
                                  </span>{" "}
                                  {NOTIFICATION_TEXT[n.type] ??
                                    "tuvo actividad"}
                                </p>

                                {n.createdAt && (
                                  <p className="mt-1 text-[13px] text-ink-soft">
                                    {formatRelativeTime(n.createdAt)}
                                  </p>
                                )}
                              </div>
                            </div>
                          );

                          // Los mensajes se leen en la ventana de chat, no en otra página.
                          if (n.type === "chat_message" && n.conversationId) {
                            return (
                              <button
                                key={n.id}
                                type="button"
                                onClick={() => {
                                  setOpen(false);
                                  openChat({
                                    id: n.conversationId,
                                    other: {
                                      id: n.conversationId,
                                      otherUserName: n.actorUserName,
                                    },
                                  });
                                }}
                                className="block w-full rounded-2xl bg-mist p-3 text-left transition hover:bg-sun"
                              >
                                {content}
                              </button>
                            );
                          }

                          return (
                            <Link
                              key={n.id}
                              to={notificationLink(n)}
                              onClick={() => setOpen(false)}
                              className="block rounded-2xl bg-mist p-3 transition hover:bg-sun"
                            >
                              {content}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PROFILE */}
              <NavLink
                to="/profile"
                className={`springy hidden items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-bold text-ink hover:scale-105 sm:inline-flex ${
                  location.pathname === "/profile" ||
                  location.pathname.startsWith("/settings")
                    ? "bg-sun"
                    : "bg-mist hover:bg-sun"
                }`}
              >
                <UserAvatar
                  name={user?.userName || "P"}
                  src={user?.avatarUrl}
                  size="h-8 w-8"
                  text="text-[13px]"
                  tone="bg-mist text-ink"
                />
                {user?.userName || "Perfil"}
              </NavLink>

              {/* LOGOUT */}
              <button
                type="button"
                onClick={handleLogout}
                className="hidden whitespace-nowrap rounded-full px-3 py-2.5 text-sm font-bold underline decoration-2 underline-offset-4 hover:text-accent xl:inline-flex"
              >
                Cerrar sesión
              </button>

              {/* MENU MÓVIL */}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-mist text-ink transition hover:bg-sun xl:hidden"
                aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={menuOpen}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  {menuOpen ? (
                    <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                  ) : (
                    <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                  )}
                </svg>
              </button>
            </div>
          </>
        ) : (
          <>
            <nav className="hidden items-center gap-4 lg:flex xl:gap-7">
              {renderNavItem("/", "Inicio")}
              {renderNavItem("/feed", "Feed")}
              {renderNavItem("/catalog", "Catálogo")}
            </nav>

            <div className="flex items-center gap-3">
              <NavLink
                to="/login"
                className="hidden rounded-full bg-mist px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-sun sm:inline-flex"
              >
                Ingresar
              </NavLink>

              <NavLink
                to="/register"
                className="whitespace-nowrap rounded-full bg-accent px-4 py-2.5 text-sm font-bold text-white transition hover:bg-accent-hover"
              >
                Crear cuenta
              </NavLink>

              {/* MENU MÓVIL */}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-mist text-ink transition hover:bg-sun xl:hidden"
                aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={menuOpen}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  {menuOpen ? (
                    <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                  ) : (
                    <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                  )}
                </svg>
              </button>
            </div>
          </>
        )}
      </div>
      {menuOpen && (
        <nav className="menu-in max-h-[calc(100dvh-5rem)] overflow-y-auto border-t-4 border-ink bg-white py-3 xl:hidden">
          <NavLink to="/" className={mobileLinkClass} end>
            Inicio
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/search" className={mobileLinkClass}>
              Buscar
            </NavLink>
          )}
          <NavLink to="/feed" className={mobileLinkClass}>
            Feed
          </NavLink>
          <NavLink to="/catalog" className={mobileLinkClass}>
            Catálogo
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/my-list" className={mobileLinkClass}>
                Mi lista
              </NavLink>
              <NavLink to="/profile" className={mobileLinkClass}>
                {user?.userName || "Perfil"}
              </NavLink>
              <NavLink to="/lists" className={mobileLinkClass}>
                Mis listas
              </NavLink>
              <NavLink to="/settings/security" className={mobileLinkClass}>
                Seguridad
              </NavLink>
              {user?.isAdmin && (
                <NavLink to="/admin/reports" className={mobileLinkClass}>
                  Denuncias
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white"
              >
                Cerrar sesión
              </button>
            </>
          )}
          {!isAuthenticated && (
            <NavLink to="/login" className={mobileLinkClass}>
              Ingresar
            </NavLink>
          )}
        </nav>
      )}
    </header>
  );
};

export default Navbar;
