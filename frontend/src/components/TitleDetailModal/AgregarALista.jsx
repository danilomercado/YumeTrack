import { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../context/ToastContext";
import { addListItemRequest, getMyListsRequest } from "../../services/communityService";
import Aviso from "../../diseno/Aviso";
import usePedido from "./usarPedido";

// Suma el título a una de tus listas compartibles.
const AgregarALista = ({ kitsuId, mediaType, onNavigate }) => {
  const { toast } = useToast();
  const { datos: listas, error, recargar } = usePedido(getMyListsRequest, "listas");
  const [elegida, setElegida] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const token = elegida || listas?.[0]?.token;

  const agregar = async () => {
    try {
      setOcupado(true);
      await addListItemRequest(token, { kitsuId, mediaType });
      toast("Agregado a la lista");
    } catch (fallo) {
      toast(fallo.message || "No se pudo agregar a la lista", "error");
    } finally {
      setOcupado(false);
    }
  };

  if (!error && listas === null) return null;

  return (
    <>
      <h2>Agregar a una lista</h2>
      {error ? (
        <Aviso texto="No se pudieron cargar tus listas." onReintentar={recargar} />
      ) : listas.length === 0 ? (
        <Link to="/lists" className="btn gl" onClick={onNavigate}>
          Crear mi primera lista
        </Link>
      ) : (
        <div className="btns alista">
          <select
            value={token}
            onChange={(event) => setElegida(event.target.value)}
            aria-label="Elegí una lista"
          >
            {listas.map((lista) => (
              <option key={lista.token} value={lista.token}>
                {lista.title}
              </option>
            ))}
          </select>
          <button type="button" className="btn gl" disabled={ocupado} onClick={agregar}>
            Agregar
          </button>
        </div>
      )}
    </>
  );
};

export default AgregarALista;
