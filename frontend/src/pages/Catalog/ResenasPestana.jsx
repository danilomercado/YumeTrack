import { Resenas, ResenasCargando } from "../../components/Resena/Resenas";
import Aviso from "../../diseno/Aviso";
import usePedido from "../../components/TitleDetailModal/usarPedido";
import { PAGINAS } from "../../services/feedPaginas";

const TEXTOS = {
  global: {
    vacio: "Todavía no hay reseñas públicas para mostrar.",
    fallo: "No se pudo cargar el feed global.",
  },
  following: {
    vacio: "Todavía no hay reseñas de usuarios que seguís.",
    fallo: "No se pudo cargar el feed de seguidos.",
  },
};

// Las reseñas más nuevas, de todo el mundo o de quienes seguís.
const ResenasPestana = ({ tipo }) => {
  const { datos, error, recargar } = usePedido(
    async () => (await PAGINAS[tipo](1)).items,
    tipo,
  );

  if (error) return <Aviso texto={TEXTOS[tipo].fallo} onReintentar={recargar} />;
  if (!datos) return <ResenasCargando />;
  if (!datos.length) return <Aviso texto={TEXTOS[tipo].vacio} />;
  return <Resenas items={datos} />;
};

export default ResenasPestana;
