import { useParams } from "react-router-dom";
import ReviewComments from "../../components/ReviewComments/ReviewComments";
import Aviso from "../../diseno/Aviso";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import Portadilla from "./Portadilla";
import useResena from "./usarResena";

const ReviewDetail = () => {
  useDocumentTitle("Reseña");
  const { id } = useParams();
  const { resena, error, cargar } = useResena(id);

  if (error) {
    return (
      <main className="yt">
        <div className="w lde">
          <Aviso
            texto="No se pudo cargar la reseña."
            onReintentar={error.reintentable ? cargar : undefined}
          />
        </div>
      </main>
    );
  }

  if (!resena) {
    return (
      <main className="yt">
        <div className="w lde cargas" role="status" aria-label="Cargando la reseña">
          {[0, 1, 2].map((i) => (
            <div key={i} className="carga" />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="yt">
      <Portadilla id={id} resena={resena} />
      <section className="w cms">
        <h2 className="h3">Comentarios</h2>
        <ReviewComments userTitleId={id} />
      </section>
    </main>
  );
};

export default ReviewDetail;
