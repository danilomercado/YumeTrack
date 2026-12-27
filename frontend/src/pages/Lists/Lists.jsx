import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import usePedido from "../../components/TitleDetailModal/usarPedido";
import { useToast } from "../../context/ToastContext";
import Aviso from "../../diseno/Aviso";
import Encabezado from "../../diseno/Encabezado";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { createListRequest, getMyListsRequest } from "../../services/communityService";
import Abanico from "./Abanico";
import CamposLista from "./CamposLista";

const NUEVA = { title: "", description: "", isPublic: true };

const Lists = () => {
  useDocumentTitle("Mis listas");
  const navigate = useNavigate();
  const { toast } = useToast();
  const { datos: listas, error, recargar } = usePedido(getMyListsRequest, "mias");
  const [nueva, setNueva] = useState(NUEVA);
  const [creando, setCreando] = useState(false);

  const crear = async (event) => {
    event.preventDefault();
    if (!nueva.title.trim()) {
      toast("Poné un nombre para la lista", "error");
      return;
    }

    try {
      setCreando(true);
      const { token } = await createListRequest(nueva);
      toast("Lista creada");
      navigate(`/l/${token}`);
    } catch (fallo) {
      toast(fallo.message || "No se pudo crear la lista", "error");
    } finally {
      setCreando(false);
    }
  };

  const contenido = () => {
    if (error) return <Aviso texto="No se pudieron cargar tus listas." onReintentar={recargar} />;
    if (!listas) {
      return (
        <ul className="lss" role="status" aria-label="Cargando tus listas">
          {[0, 1, 2].map((i) => (
            <li key={i}>
              <span className="aba carga" />
            </li>
          ))}
        </ul>
      );
    }
    if (!listas.length) {
      return (
        <Aviso texto="Todavía no armaste ninguna lista. Creá la primera con el botón de arriba, o agregá títulos desde su ficha." />
      );
    }

    return (
      <ul className="lss">
        {listas.map((lista) => (
          <li key={lista.token}>
            <Link to={`/l/${lista.token}`}>
              <Abanico portadas={lista.covers ?? []} />
              <b>{lista.title}</b>
              <small>
                {lista.isPublic ? "Pública" : "Privada"}, {lista.itemsCount}{" "}
                {lista.itemsCount === 1 ? "título" : "títulos"}
              </small>
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <main className="yt">
      <Encabezado
        kanji="集"
        titulo="Mis listas"
        texto="Armá listas temáticas y compartilas con un enlace."
        personaje="kimetsu"
      />
      <section className="w ml">
        <form className="nl2" onSubmit={crear}>
          <CamposLista
            lista={nueva}
            onCambiar={setNueva}
            textoPublica="Pública: cualquiera con el enlace puede verla"
          />
          <button type="submit" className="btn red" disabled={creando}>
            Crear lista
          </button>
        </form>
        {contenido()}
      </section>
    </main>
  );
};

export default Lists;
