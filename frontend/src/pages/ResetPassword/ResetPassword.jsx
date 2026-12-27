import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthShell from "../../components/AuthShell/AuthShell";
import Campo from "../../diseno/Campo";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { resetPasswordRequest } from "../../services/authService";
import { useToast } from "../../context/ToastContext";

const ResetPassword = () => {
  useDocumentTitle("Nueva contraseña");
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const email = params.get("email") ?? "";
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (password !== confirm) {
      setErrorMessage("Las contraseñas no coinciden.");
      return;
    }

    try {
      setIsLoading(true);
      await resetPasswordRequest({ email, token, newPassword: password });
      toast("Contraseña actualizada");
      navigate("/login");
    } catch (error) {
      setErrorMessage(error.message || "No se pudo cambiar la contraseña.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell>
      <form className="on" onSubmit={handleSubmit}>
        <h1>Nueva contraseña</h1>
        <p>Elegí una contraseña de al menos 8 caracteres, con letras y números.</p>

        {!email || !token ? (
          <p role="status">
            Este enlace no es válido.{" "}
            <Link to="/forgot-password">Pedí uno nuevo</Link>.
          </p>
        ) : (
          <>
            <Campo
              etiqueta="Contraseña nueva"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <Campo
              etiqueta="Repetila"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
            {errorMessage && (
              <p className="err" role="alert">
                {errorMessage}
              </p>
            )}
            <button type="submit" className="btn red" disabled={isLoading}>
              {isLoading ? "Guardando..." : "Cambiar contraseña"}
            </button>
          </>
        )}

        <p>
          ¿El enlace venció?{" "}
          <button type="button" onClick={() => navigate("/forgot-password")}>
            Pedir otro
          </button>
        </p>
      </form>
    </AuthShell>
  );
};

export default ResetPassword;
