import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Campo from "../../diseno/Campo";
import { registerRequest } from "../../services/authService";

const Register = ({ activo }) => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    userName: "",
    email: "",
    password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [usernameSuggestions, setUsernameSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Al pasar al ingreso no queda la contraseña ni el error anterior.
  useEffect(() => {
    if (activo) return;
    setForm((prev) => ({ ...prev, password: "" }));
    setErrorMessage("");
    setUsernameSuggestions([]);
  }, [activo]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrorMessage("");
    setUsernameSuggestions([]);
  };

  const handleSuggestionClick = (suggestion) => {
    setForm((prev) => ({
      ...prev,
      userName: suggestion,
    }));

    setErrorMessage("");
    setUsernameSuggestions([]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isLoading) return;

    setErrorMessage("");
    setUsernameSuggestions([]);

    if (!form.userName.trim() || !form.email.trim() || !form.password.trim()) {
      setErrorMessage("Completá usuario, correo y contraseña.");
      return;
    }

    try {
      setIsLoading(true);

      const data = await registerRequest({
        userName: form.userName.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      login(data);
      navigate("/search");
    } catch (error) {
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        "No se pudo crear la cuenta.";

      setErrorMessage(backendMessage);

      const suggestions = error?.response?.data?.suggestions;

      if (Array.isArray(suggestions)) {
        setUsernameSuggestions(suggestions);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={activo ? "on" : undefined}>
      <h1>Crear cuenta</h1>
      <p>Registrate y empezá a trackear títulos.</p>
      <Campo
        etiqueta="Usuario"
        name="userName"
        type="text"
        autoComplete="username"
        value={form.userName}
        onChange={handleChange}
        placeholder="nombre"
      />
      <Campo
        etiqueta="Correo"
        name="email"
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={handleChange}
        placeholder="email@gmail.com"
      />
      <Campo
        etiqueta="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        value={form.password}
        onChange={handleChange}
      />
      {errorMessage && (
        <div className="err" role="alert">
          <p>{errorMessage}</p>

          {usernameSuggestions.length > 0 && (
            <div className="btns">
              {usernameSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="btn gl"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <button type="submit" className="btn red" disabled={isLoading}>
        {isLoading ? "Creando cuenta..." : "Crear cuenta"}
      </button>
      <p>
        ¿Ya tenés cuenta?{" "}
        <button type="button" onClick={() => navigate("/login")}>
          Iniciar sesión
        </button>
      </p>
    </form>
  );
};

export default Register;
