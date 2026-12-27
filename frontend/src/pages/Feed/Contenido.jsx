import ActivityCard from "../../components/ActivityCard/ActivityCard";
import { Resenas, ResenasCargando } from "../../components/Resena/Resenas";
import SuggestedUsers from "../../components/SuggestedUsers/SuggestedUsers";
import Aviso from "../../diseno/Aviso";
import { PAGINAS } from "../../services/feedPaginas";
import usePaginas from "./usarPaginas";

const VACIOS = {
  global: "No hay reseñas para mostrar.",
  following: "Todavía no hay reseñas de la gente que seguís.",
  activity: "Todavía no hay actividad de la gente que seguís.",
};

// Las sugerencias van después de las tres primeras; con pocas reseñas, al final,
// para no dejar una grilla suelta a medio llenar.
const conSugerencias = (items) => {
  const corte = items.length >= 6 ? 3 : items.length;
  return (
    <>
      <Resenas items={items.slice(0, corte)} />
      <SuggestedUsers />
      {items.length > corte && <Resenas items={items.slice(corte)} invertida />}
    </>
  );
};

const Lista = ({ pestana, items, sugerir }) => {
  if (pestana === "activity") {
    return (
      <ul className="actividades">
        {items.map((item) => (
          <ActivityCard key={item.id} item={item} />
        ))}
      </ul>
    );
  }
  return sugerir ? conSugerencias(items) : <Resenas items={items} />;
};

// Una pestaña del feed. Se monta de nuevo al cambiar: así una respuesta vieja no
// pisa a la nueva.
const Contenido = ({ pestana, conSesion }) => {
  const feed = usePaginas(PAGINAS[pestana]);

  if (!feed.items.length) {
    if (feed.cargando) return <ResenasCargando />;
    if (feed.error) return <Aviso texto="No se pudo cargar el feed." onReintentar={feed.seguir} />;
    return (
      <>
        <Aviso texto={VACIOS[pestana]} />
        {pestana !== "global" && <SuggestedUsers />}
      </>
    );
  }

  return (
    <>
      <Lista pestana={pestana} items={feed.items} sugerir={pestana === "global" && conSesion} />
      {feed.error ? (
        <Aviso texto="No se pudo cargar el feed." onReintentar={feed.seguir} />
      ) : (
        feed.hayMas && (
          <div className="btns mas">
            <button type="button" className="btn gl" disabled={feed.cargando} onClick={feed.seguir}>
              {feed.cargando ? "Cargando..." : "Cargar más"}
            </button>
          </div>
        )
      )}
    </>
  );
};

export default Contenido;
