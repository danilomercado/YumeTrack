import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { blockUserRequest } from "../../services/socialService";
import ModalDenuncia from "./ModalDenuncia";

// Menú "⋯" para denunciar contenido o bloquear a su autor.
// targetType: "review" | "comment" | "user"
const ReportMenu = ({
  targetType,
  targetId,
  userId,
  userName,
  onBlocked,
  className = "",
}) => {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [busy, setBusy] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointer = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
        setConfirmBlock(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        setConfirmBlock(false);
      }
    };

    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  if (user?.id && userId && user.id === userId) return null;

  const requireLogin = () => {
    if (isAuthenticated) return false;
    navigate("/login");
    return true;
  };

  const stop = (event) => event.stopPropagation();

  const block = async () => {
    try {
      setBusy(true);
      await blockUserRequest(userId);
      toast(`Bloqueaste a ${userName}`);
      setOpen(false);
      setConfirmBlock(false);
      onBlocked?.();
    } catch (error) {
      toast(error.message || "No se pudo bloquear", "error");
    } finally {
      setBusy(false);
    }
  };

  const itemClass =
    "block w-full rounded-xl px-3 py-2 text-left text-sm text-zinc-200 hover:bg-white/10";

  return (
    <div
      ref={rootRef}
      className={`relative ${className}`}
      onClick={stop}
      onKeyDown={stop}
    >
      <button
        type="button"
        aria-label="Más opciones"
        aria-expanded={open}
        onClick={() => {
          if (requireLogin()) return;
          setOpen((value) => !value);
          setConfirmBlock(false);
        }}
        className="flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none text-zinc-400 hover:bg-white/10 hover:text-paper"
      >
        <span aria-hidden="true">⋯</span>
      </button>

      {open && (
        <div className="pop-in pop-in-origin-tr absolute right-0 top-9 z-30 w-56 rounded-2xl bg-panel-2 p-2">
          {confirmBlock ? (
            <div className="p-2">
              <p className="text-sm text-zinc-200">
                ¿Bloquear a {userName}? No van a ver el contenido del otro y se
                corta el seguimiento.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={block}
                  className="rounded-full bg-accent px-4 py-1.5 text-sm font-bold text-paper disabled:opacity-60"
                >
                  Bloquear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmBlock(false)}
                  className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-paper"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                className={itemClass}
                onClick={() => {
                  setOpen(false);
                  setReporting(true);
                }}
              >
                Denunciar
              </button>
              {userId && (
                <button
                  type="button"
                  className={itemClass}
                  onClick={() => setConfirmBlock(true)}
                >
                  Bloquear a {userName}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {reporting && (
        <ModalDenuncia
          targetType={targetType}
          targetId={targetId}
          onCerrar={() => setReporting(false)}
        />
      )}
    </div>
  );
};

export default ReportMenu;
