import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const ToastContext = createContext({ toast: () => {} });

const VISIBLE_MS = 2600;

// Un solo aviso a la vez, que sube desde abajo. El último reemplaza al anterior.
export const ToastProvider = ({ children }) => {
  const [aviso, setAviso] = useState({ message: "", kind: "success", visible: false });
  const reloj = useRef(null);

  const toast = useCallback((message, kind = "success") => {
    clearTimeout(reloj.current);
    setAviso({ message, kind, visible: true });
    reloj.current = setTimeout(
      () => setAviso((actual) => ({ ...actual, visible: false })),
      VISIBLE_MS,
    );
  }, []);

  useEffect(() => () => clearTimeout(reloj.current), []);

  const value = useMemo(() => ({ toast }), [toast]);
  const clases = ["toast glass", aviso.kind === "error" && "error", aviso.visible && "on"];

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="yt">
        <div className={clases.filter(Boolean).join(" ")} role="status">
          {aviso.message}
        </div>
      </div>
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
