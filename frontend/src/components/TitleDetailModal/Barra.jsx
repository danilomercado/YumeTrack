import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import MeGusta from "../../diseno/MeGusta";
import Segmentos from "../../diseno/Segmentos";
import { USER_TITLE_STATUS } from "../../services/userTitleService";

const estados = (esManga) => [
  { valor: USER_TITLE_STATUS.PLANNED, texto: esManga ? "Quiero leer" : "Quiero ver" },
  { valor: USER_TITLE_STATUS.WATCHING, texto: esManga ? "Leyendo" : "Viendo" },
  { valor: USER_TITLE_STATUS.COMPLETED, texto: "Completado" },
];

// Barra fija de abajo: estado, favorito y agregar.
const Barra = ({ titulo, esManga, onAdd, onListo, onIngresar }) => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [estado, setEstado] = useState(USER_TITLE_STATUS.PLANNED);
  const [favorito, setFavorito] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const agregar = async () => {
    if (!isAuthenticated) {
      onIngresar();
      navigate("/login");
      return;
    }

    try {
      setEnviando(true);
      await onAdd(titulo, { status: estado, isFavorite: favorito });
      toast(`${titulo.title} está en tu lista`);
      onListo();
    } catch (error) {
      toast(error.message || "No se pudo agregar a tu lista.", "error");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="bar glass">
      <Segmentos
        opciones={estados(esManga)}
        valor={estado}
        onCambiar={setEstado}
        etiqueta="Agregar a tu lista como"
        vidrio={false}
      />
      <MeGusta
        activo={favorito}
        onCambiar={() => setFavorito((valor) => !valor)}
        etiqueta="Favorito"
        tamano={22}
      />
      <button
        type="button"
        className="btn red add"
        disabled={enviando || !onAdd}
        onClick={agregar}
      >
        {enviando ? "Agregando..." : "Agregar a mi lista"}
      </button>
    </div>
  );
};

export default Barra;
