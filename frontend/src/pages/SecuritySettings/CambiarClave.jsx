import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import Campo from "../../diseno/Campo";
import { changePasswordRequest } from "../../services/securityService";

const CambiarClave = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.next !== form.confirm) {
      setError("Las contraseñas nuevas no coinciden.");
      return;
    }

    try {
      setBusy(true);
      await changePasswordRequest({
        currentPassword: form.current,
        newPassword: form.next,
      });
      setForm({ current: "", next: "", confirm: "" });
      toast("Contraseña actualizada");
    } catch (err) {
      setError(err.message || "No se pudo cambiar la contraseña.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <h2 className="h3">Cambiar contraseña</h2>
      <p>Mínimo 8 caracteres, con letras y números.</p>
      <Campo
        etiqueta="Contraseña actual"
        type="password"
        autoComplete="current-password"
        value={form.current}
        onChange={update("current")}
      />
      <Campo
        etiqueta="Contraseña nueva"
        type="password"
        autoComplete="new-password"
        value={form.next}
        onChange={update("next")}
      />
      <Campo
        etiqueta="Repetí la nueva"
        type="password"
        autoComplete="new-password"
        value={form.confirm}
        onChange={update("confirm")}
      />
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn red" disabled={busy}>
        Guardar
      </button>
    </form>
  );
};

export default CambiarClave;
