import { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../context/ToastContext";
import { updateListRequest } from "../../services/communityService";
import CamposLista from "../Lists/CamposLista";

// Nombre, descripción y acciones; quien es dueño la edita en el lugar.
const Cabecera = ({ token, lista, titulo, onGuardada, onEliminar }) => {
  const { toast } = useToast();
  const [borrador, setBorrador] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Enlace copiado");
    } catch {
      toast("Copiá el enlace desde la barra del navegador", "error");
    }
  };

  const editar = () =>
    setBorrador({
      title: lista.title,
      description: lista.description ?? "",
      isPublic: lista.isPublic,
    });

  const guardar = async (event) => {
    event.preventDefault();
    if (!borrador.title.trim()) {
      toast("Poné un nombre para la lista", "error");
      return;
    }

    try {
      setGuardando(true);
      await updateListRequest(token, borrador);
      onGuardada(borrador);
      setBorrador(null);
      toast("Lista actualizada");
    } catch (fallo) {
      toast(fallo.message || "No se pudo guardar", "error");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="w lde">
      <p>
        Lista de <Link to={`/profile/${lista.ownerName}`}>{lista.ownerName}</Link>
        {!lista.isPublic && ", privada"}
      </p>
      {borrador ? (
        <form className="nl2" onSubmit={guardar}>
          <CamposLista lista={borrador} onCambiar={setBorrador} textoPublica="Pública" />
          <div className="btns">
            <button type="submit" className="btn red" disabled={guardando}>
              Guardar
            </button>
            <button type="button" className="btn gl" onClick={() => setBorrador(null)}>
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <>
          <h1 ref={titulo} tabIndex={-1}>
            {lista.title}
          </h1>
          {lista.description && <p className="desc">{lista.description}</p>}
          <div className="btns">
            {lista.isPublic && (
              <button type="button" className="btn red" onClick={copiar}>
                Copiar enlace
              </button>
            )}
            {lista.isOwner && (
              <>
                <button type="button" className="btn gl" onClick={editar}>
                  Editar
                </button>
                <button type="button" className="btn gl" onClick={onEliminar}>
                  Eliminar
                </button>
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default Cabecera;
