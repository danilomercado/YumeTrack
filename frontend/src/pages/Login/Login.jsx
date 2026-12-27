import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Campo from "../../diseno/Campo";
import { loginMfaRequest, loginRequest } from "../../services/authService";

// Formulario de ingreso y, si la cuenta lo pide, el paso del código.
const Login = ({ activo }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mfaToken, setMfaToken] = useState(null);
  const [mfaCode, setMfaCode] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const salirDelCodigo = () => {
    setMfaToken(null);
    setMfaCode("");
    setErrorMessage("");
    setForm((prev) => ({ ...prev, password: "" }));
  };

  // Al pasar al registro no queda la contraseña ni el paso del código.
  useEffect(() => {
    if (!activo) salirDelCodigo();
  }, [activo]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!form.email.trim() || !form.password.trim()) {
      setErrorMessage("Completa correo y contraseña");
      return;
    }

    try {
      setIsLoading(true);

      const data = await loginRequest({
        email: form.email,
        password: form.password,
      });

      if (data.mfaRequired) {
        setMfaToken(data.mfaToken);
        return;
      }

      login(data);
      navigate("/");
    } catch (error) {
      const backedMessage =
        error.response?.data?.message ||
        error.response?.data?.title ||
        "No se pudo iniciar sesión";
      setErrorMessage(backedMessage);
    } finally {
      setIsLoading(false);
    }
  };
  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!mfaCode.trim()) {
      setErrorMessage("Ingresá el código.");
      return;
    }

    try {
      setIsLoading(true);
      const data = await loginMfaRequest({ mfaToken, code: mfaCode });
      login(data);
      navigate("/");
    } catch (error) {
      setErrorMessage(error.message || "El código no es correcto.");
    } finally {
      setIsLoading(false);
    }
  };

  const error = errorMessage && (
    <p className="err" role="alert">
      {errorMessage}
    </p>
  );

  if (mfaToken) {
    return (
      <form key="codigo" onSubmit={handleMfaSubmit} className={activo ? "on" : undefined}>
        <h1>Verificación en dos pasos</h1>
        <p>
          Escribí el código de 6 dígitos de tu app de autenticación, o uno de
          tus códigos de recuperación.
        </p>
        <Campo
          etiqueta="Código de verificación"
          autoFocus
          inputMode="text"
          autoComplete="one-time-code"
          value={mfaCode}
          onChange={(e) => setMfaCode(e.target.value)}
          placeholder="123456"
        />
        {error}
        <button type="submit" className="btn red" disabled={isLoading}>
          {isLoading ? "Verificando..." : "Verificar"}
        </button>
        <p>
          ¿No es tu cuenta?{" "}
          <button type="button" onClick={salirDelCodigo}>
            Volver
          </button>
        </p>
      </form>
    );
  }

  return (
    <form key="datos" onSubmit={handleSubmit} className={activo ? "on" : undefined}>
      <h1>Iniciar sesión</h1>
      <p>Accedé a tu cuenta para continuar.</p>
      <Campo
        etiqueta="Correo"
        name="email"
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={handleChange}
        placeholder="tuemail@gmail.com"
      />
      <Campo
        etiqueta="Contraseña"
        name="password"
        type="password"
        autoComplete="current-password"
        value={form.password}
        onChange={handleChange}
      />
      {error}
      <button type="submit" className="btn red" disabled={isLoading}>
        {isLoading ? "Ingresando..." : "Iniciar sesión"}
      </button>
      <p>
        <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
      </p>
      <p>
        ¿Todavía no tenés cuenta?{" "}
        <button type="button" onClick={() => navigate("/register")}>
          Crear cuenta
        </button>
      </p>
    </form>
  );
};

export default Login;
