import { useMemo } from "react";
import Resena from "../../components/Resena/Resena";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import Carril from "../../diseno/Carril";
import Libro from "../../diseno/Libro";
import Tarjeta from "../../diseno/Tarjeta";
import useCalma from "../../diseno/usarCalma";
import { getTrendingMangaRequest, getTrendingTitlesRequest } from "../../services/titleService";
import { currentSeasonLabel } from "../../utils/currentSeason";
import Cinta from "./Cinta";
import Escena from "./Escena";
import TituloSeccion from "./TituloSeccion";
import useActividad from "./usarActividad";
import useFicha from "./usarFicha";
import useTitulos from "./usarTitulos";
import useTomos from "./usarTomos";

const DESTACADOS = 6;

const pedirAnime = () => getTrendingTitlesRequest(16);
const pedirManga = () => getTrendingMangaRequest(10);

// Las mismas cajas de cada sección, apagadas, mientras llegan los datos.
const Cargando = ({ cuantas, children }) => (
  <div role="status" aria-label="Cargando">
    {children(Array.from({ length: cuantas }, (_, i) => i))}
  </div>
);

const Aviso = ({ texto, onReintentar }) => (
  <div className="vac" role={onReintentar ? "alert" : undefined}>
    <p>{texto}</p>
    {onReintentar && (
      <button type="button" className="btn gl" onClick={onReintentar}>
        Reintentar
      </button>
    )}
  </div>
);

const CarrilDeTitulos = ({ lista, titulos, etiqueta, pieza, caja, onAbrir }) => {
  const Pieza = pieza;
  if (lista.cargando) {
    return (
      <Cargando cuantas={6}>
        {(cajas) => (
          // Sin foco ni flechas: todavía no hay nada que recorrer.
          <div className="rw">
            <div className="rail">
              {cajas.map((i) => (
                <div key={i} className={caja[0]}>
                  <span className={`${caja[1]} carga`} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Cargando>
    );
  }
  if (lista.error) return <Aviso texto={lista.error} onReintentar={lista.recargar} />;
  if (!titulos.length) return <Aviso texto="Todavía no hay títulos para mostrar." />;

  return (
    <Carril etiqueta={etiqueta}>
      {titulos.map((titulo) => (
        <Pieza key={titulo.id} titulo={titulo} onAbrir={onAbrir} />
      ))}
    </Carril>
  );
};

const Resenas = ({ actividad }) => {
  if (actividad.cargando) {
    return (
      <Cargando cuantas={3}>
        {(cajas) => (
          <div className="revs">
            {cajas.map((i) => (
              <div key={i} className="rev carga" />
            ))}
          </div>
        )}
      </Cargando>
    );
  }
  if (actividad.error) {
    return <Aviso texto="No se pudo cargar la actividad." onReintentar={actividad.recargar} />;
  }
  if (!actividad.items.length) {
    return <Aviso texto="Todavía no hay actividad para mostrar." />;
  }

  return (
    <div className="revs">
      {actividad.items.map((item) => (
        <Resena key={item.userTitleId} item={item} />
      ))}
    </div>
  );
};

const Home = () => {
  const anime = useTitulos(pedirAnime, "No se pudieron cargar los animes.");
  const manga = useTitulos(pedirManga, "No se pudieron cargar los mangas.");
  const actividad = useActividad();
  const { abrirFicha, ficha } = useFicha();

  const destacados = useMemo(() => anime.titulos.slice(0, DESTACADOS), [anime.titulos]);
  const enEmision = anime.titulos.slice(DESTACADOS);
  const tomos = useTomos(manga.titulos.length > 0, useCalma());

  return (
    <>
      <main className="yt">
        <Escena destacados={destacados} onAbrir={abrirFicha} />
        <Cinta />

        <section className="sec w">
          <TituloSeccion
            kanji="動"
            titulo={`Más en emisión, ${currentSeasonLabel().toLowerCase()}`}
            enlace="Ver catálogo"
            a="/catalog"
          />
          <CarrilDeTitulos
            lista={anime}
            titulos={enEmision}
            etiqueta="Más en emisión"
            pieza={Tarjeta}
            caja={["card", "cv"]}
            onAbrir={abrirFicha}
          />
        </section>

        <section className="papel" ref={tomos}>
          <div className="w">
            <TituloSeccion kanji="漫" titulo="Manga en publicación" enlace="Ver catálogo" a="/catalog" />
            <CarrilDeTitulos
              lista={manga}
              titulos={manga.titulos}
              etiqueta="Manga en publicación"
              pieza={Libro}
              caja={["book", "bk3"]}
              onAbrir={abrirFicha}
            />
          </div>
        </section>

        <section className="sec w">
          <TituloSeccion kanji="声" titulo="Actividad de la comunidad" enlace="Ver feed" a="/feed" />
          <Resenas actividad={actividad} />
        </section>
      </main>

      {/* La ficha todavía usa Tailwind: va afuera de `.yt`. */}
      <TitleDetailModal {...ficha} />
    </>
  );
};

export default Home;
