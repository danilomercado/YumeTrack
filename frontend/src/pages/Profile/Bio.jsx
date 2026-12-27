import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import { updateMyProfileRequest } from "../../services/userService";

const MAXIMO = 300;

// La biografía. `avatarUrl` viaja junto porque la API guarda las dos cosas.
const Bio = ({ guardada, avatarUrl, onGuardada }) => {
  const { toast } = useToast();
  const [texto, setTexto] = useState(guardada);
  const [guardando, setGuardando] = useState(false);
  const hayCambios = texto.trim() !== guardada.trim();

  const guardar = async () => {
    try {
      setGuardando(true);
      const respuesta = await updateMyProfileRequest({
        bio: texto.trim() || null,
        avatarUrl,
      });
      const nueva = respuesta?.bio ?? "";
      setTexto(nueva);
      onGuardada(nueva);
      toast("Biografía actualizada correctamente.");
    } catch (error) {
      toast(error.message || "No se pudo actualizar la biografía.", "error");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="bio">
      <label htmlFor="bio">Esta bio se muestra en tu perfil público.</label>
      <textarea
        id="bio"
        rows={4}
        maxLength={MAXIMO}
        placeholder="Contá algo de vos, tus gustos o qué tipo de anime/manga te gusta..."
        value={texto}
        onChange={(event) => setTexto(event.target.value)}
      />
      <div>
        <small>
          {texto.length}/{MAXIMO}
        </small>
        <button
          type="button"
          className="btn red"
          disabled={guardando || !hayCambios}
          onClick={guardar}
        >
          {guardando ? "Guardando..." : hayCambios ? "Guardar bio" : "Sin cambios"}
        </button>
      </div>
    </div>
  );
};

export default Bio;
