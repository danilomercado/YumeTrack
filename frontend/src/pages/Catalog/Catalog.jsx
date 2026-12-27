import { useState } from "react";
import SinSesion from "../../components/Resena/SinSesion";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import useFicha from "../../components/TitleDetailModal/usarFicha";
import { useAuth } from "../../context/AuthContext";
import Encabezado from "../../diseno/Encabezado";
import Segmentos from "../../diseno/Segmentos";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import ResenasPestana from "./ResenasPestana";
import Titulos from "./Titulos";

const PESTANAS = [
  { valor: "anime", texto: "Anime" },
  { valor: "manga", texto: "Manga" },
  { valor: "global", texto: "Feed global" },
  { valor: "following", texto: "Siguiendo" },
];

const BAJADAS = {
  anime: "Explorá títulos populares de anime y descubrí algo nuevo.",
  manga: "Explorá mangas populares y agregalos a tu lista.",
  global: "Reseñas recientes de toda la comunidad.",
  following: "Lo último de la gente que seguís.",
};

const Catalog = () => {
  useDocumentTitle("Catálogo");
  const { isAuthenticated } = useAuth();
  const { abrirFicha, ficha } = useFicha();
  const [pestana, setPestana] = useState("anime");

  const contenido = () => {
    if (pestana === "anime" || pestana === "manga") {
      return <Titulos tipo={pestana} onAbrir={abrirFicha} />;
    }
    if (pestana === "following" && !isAuthenticated) return <SinSesion />;
    return <ResenasPestana tipo={pestana} />;
  };

  return (
    <>
      <main className="yt">
        <Encabezado
          kanji="図"
          titulo="Anime, manga y comunidad"
          texto={BAJADAS[pestana]}
          personaje="goku"
        />
        <section className="w ml tabs">
          <Segmentos etiqueta="Catálogo" opciones={PESTANAS} valor={pestana} onCambiar={setPestana} />
          {/* Cada pestaña se monta de nuevo: una respuesta vieja no pisa a la nueva. */}
          <div key={pestana} className="tp on">
            {contenido()}
          </div>
        </section>
      </main>

      <TitleDetailModal {...ficha} />
    </>
  );
};

export default Catalog;
