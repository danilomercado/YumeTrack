import { useState } from "react";
import SinSesion from "../../components/Resena/SinSesion";
import { useAuth } from "../../context/AuthContext";
import Encabezado from "../../diseno/Encabezado";
import Segmentos from "../../diseno/Segmentos";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import Contenido from "./Contenido";

const PESTANAS = [
  { valor: "global", texto: "Feed global" },
  { valor: "following", texto: "Siguiendo" },
  { valor: "activity", texto: "Actividad" },
];

const Feed = () => {
  useDocumentTitle("Feed");
  const { isAuthenticated } = useAuth();
  const [pestana, setPestana] = useState("global");

  return (
    <main className="yt">
      <Encabezado
        kanji="声"
        titulo="Feed de reseñas"
        texto="Descubrí lo que está viendo y reseñando la comunidad de YumeTrack."
        personaje="luffy"
      />
      <section className="w ml tabs">
        <Segmentos etiqueta="Feed" opciones={PESTANAS} valor={pestana} onCambiar={setPestana} />
        <div key={pestana} className="tp on">
          {pestana !== "global" && !isAuthenticated ? (
            <SinSesion />
          ) : (
            <Contenido pestana={pestana} conSesion={isAuthenticated} />
          )}
        </div>
      </section>
    </main>
  );
};

export default Feed;
