import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import useFicha from "../../components/TitleDetailModal/usarFicha";
import { useToast } from "../../context/ToastContext";
import Aviso from "../../diseno/Aviso";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { deleteListRequest, removeListItemRequest } from "../../services/communityService";
import aTitulo from "../../utils/aTitulo";
import Cabecera from "./Cabecera";
import Posicion from "./Posicion";
import useLista from "./usarLista";

const VACIA_PROPIA =
  "La lista está vacía. Abrí la ficha de cualquier anime o manga y agregalo desde ahí.";

const ListDetail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { lista, setLista, error, cargar } = useLista(token);
  const { abrirFicha, ficha } = useFicha();
  const [quitando, setQuitando] = useState(null);
  const [porEliminar, setPorEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const titulo = useRef(null);

  useDocumentTitle(lista?.title ?? "Lista");

  const quitar = async (id) => {
    try {
      setQuitando(id);
      await removeListItemRequest(token, id);
      setLista((antes) => ({ ...antes, items: antes.items.filter((item) => item.id !== id) }));
      // La fila ya no está: el foco no se pierde.
      titulo.current?.focus({ preventScroll: true });
    } catch (fallo) {
      toast(fallo.message || "No se pudo quitar", "error");
    } finally {
      setQuitando(null);
    }
  };

  const eliminar = async () => {
    try {
      setEliminando(true);
      await deleteListRequest(token);
      toast("Lista eliminada");
      navigate("/lists");
    } catch (fallo) {
      toast(fallo.message || "No se pudo eliminar", "error");
      setPorEliminar(false);
    } finally {
      setEliminando(false);
    }
  };

  if (error) {
    return (
      <main className="yt">
        <div className="w lde">
          <Aviso texto={error.texto} onReintentar={error.reintentable ? cargar : undefined} />
          <Link className="btn gl" to="/">
            Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  if (!lista) {
    return (
      <main className="yt">
        <div className="w lde cargas" role="status" aria-label="Cargando la lista">
          {[0, 1, 2].map((i) => (
            <div key={i} className="carga" />
          ))}
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="yt">
        <Cabecera
          token={token}
          lista={lista}
          titulo={titulo}
          onGuardada={(cambios) => setLista((antes) => ({ ...antes, ...cambios }))}
          onEliminar={() => setPorEliminar(true)}
        />
        {lista.items.length ? (
          <ol className="w top">
            {lista.items.map((item, i) => (
              <Posicion
                key={item.id}
                item={item}
                puesto={i + 1}
                propia={lista.isOwner}
                quitando={quitando === item.id}
                onAbrir={(origen) => abrirFicha(aTitulo({ ...item, externalId: item.kitsuId }), origen)}
                onQuitar={() => quitar(item.id)}
              />
            ))}
          </ol>
        ) : (
          <div className="w">
            <Aviso texto={lista.isOwner ? VACIA_PROPIA : "Esta lista todavía no tiene títulos."} />
          </div>
        )}
      </main>

      <ConfirmModal
        isOpen={porEliminar}
        title="Eliminar lista"
        message={`¿Seguro que querés eliminar «${lista.title}»?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={eliminar}
        onCancel={() => setPorEliminar(false)}
        isLoading={eliminando}
      />
      <TitleDetailModal {...ficha} />
    </>
  );
};

export default ListDetail;
