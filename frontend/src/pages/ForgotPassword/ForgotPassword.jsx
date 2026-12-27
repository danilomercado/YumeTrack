import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Campo from "../../diseno/Campo";
import AuthShell from "../../components/AuthShell/AuthShell";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { forgotPasswordRequest } from "../../services/authService";

const ForgotPassword = () => {
  useDocumentTitle("Recuperar contraseña");
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (!email.trim()) {
      setErrorMessage("Ingresá tu correo.");
      return;
    }

    try {
      setIsLoading(true);
      await forgotPasswordRequest(email.trim());
      setSent(true);
    } catch (error) {
      setErrorMessage(error.message || "No se pudo enviar el pedido.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell>
      <form className="on" onSubmit={handleSubmit}>
        <h1>Recuperar contraseña</h1>
        <p>Te enviamos un enlace para elegir una nueva.</p>

        {sent ? (
          <p role="status">
            Si ese correo está registrado, ya te mandamos un enlace. Revisá tu
            bandeja de entrada y la carpeta de spam. El enlace vale 30 minutos.
          </p>
        ) : (
          <>
            <Campo
              etiqueta="Correo"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tuemail@gmail.com"
            />
            {errorMessage && (
              <p className="err" role="alert">
                {errorMessage}
              </p>
            )}
            <button type="submit" className="btn red" disabled={isLoading}>
              {isLoading ? "Enviando..." : "Enviar enlace"}
            </button>
          </>
        )}

        <p>
          ¿Te acordaste?{" "}
          <button type="button" onClick={() => navigate("/login")}>
            Volver a ingresar
          </button>
        </p>
      </form>
    </AuthShell>
  );
};

export default ForgotPassword;
