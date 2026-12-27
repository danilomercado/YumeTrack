import { useState } from "react";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import useFicha from "../../components/TitleDetailModal/usarFicha";
import { useAuth } from "../../context/AuthContext";
import Aviso from "../../diseno/Aviso";
import Encabezado from "../../diseno/Encabezado";
import GrillaCargando from "../../diseno/GrillaCargando";
import { Lupa } from "../../diseno/iconos";
import Persona from "../../diseno/Persona";
import Tarjeta from "../../diseno/Tarjeta";
import textoMeta from "../../diseno/textoMeta";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import esPropio from "../../utils/esPropio";
import useBusqueda from "./usarBusqueda";

// Acá se mezclan anime y manga: el manga se aclara debajo del nombre.
const meta = (titulo) => {
  if (titulo.mediaType?.toLowerCase() !== "manga") return textoMeta(titulo);
  const capitulos = titulo.chapterCount ? `${titulo.chapterCount} caps` : null;
  return ["Manga", textoMeta(titulo), capitulos].filter(Boolean).join(", ");
};

const Cuenta = ({ total }) => (
  <small className="cuenta">
    {total} {total === 1 ? "resultado" : "resultados"}
  </small>
);

const Search = () => {
  useDocumentTitle("Buscar");
  const { user } = useAuth();
  const [consulta, setConsulta] = useState("");
  const { titulos, usuarios, cargando, error, buscarYa } = useBusqueda(consulta);
  const { abrirFicha, ficha } = useFicha();

  const texto = consulta.trim();
  const personas = usuarios.filter((persona) => !esPropio(user, { userName: persona.userName }));
  const sinNada = !titulos.length && !personas.length;

  const enviar = (event) => {
    event.preventDefault();
    if (texto) buscarYa();
  };

  const aviso = () => {
    if (!texto) return <Aviso texto="Escribí el nombre de un anime, manga o usuario para buscar." />;
    if (error) return <Aviso texto={error} onReintentar={buscarYa} />;
    if (!sinNada) return null;
    if (cargando) return <GrillaCargando etiqueta="Buscando usuarios y títulos" />;
    return <Aviso texto={`No encontramos resultados para “${texto}”.`} />;
  };

  return (
    <>
      <main className="yt">
        <Encabezado
          kanji="探"
          titulo="Buscar anime, manga o usuarios"
          texto="Encontrá personas y títulos para descubrir más dentro de YumeTrack."
          personaje="edward"
        />
        <section className="w ml">
          <form className="bus glass" role="search" onSubmit={enviar}>
            <Lupa tamano={24} trazo={2.4} />
            <input
              type="search"
              aria-label="Buscar"
              placeholder="Buscar anime, manga o usuarios"
              value={consulta}
              onChange={(event) => setConsulta(event.target.value)}
            />
            <button type="submit" className="btn red">
              Buscar
            </button>
          </form>

          {aviso()}

          {personas.length > 0 && (
            <div className="bu">
              <h2 className="h3">
                Usuarios <Cuenta total={personas.length} />
              </h2>
              <ul className="usg">
                {personas.map((persona) => (
                  <Persona
                    key={persona.userName}
                    nombre={persona.userName}
                    avatarUrl={persona.avatarUrl}
                    detalle={`${persona.totalTitles} títulos en su lista`}
                  />
                ))}
              </ul>
            </div>
          )}

          {titulos.length > 0 && (
            <div className="bt">
              <h2 className="h3">
                Anime y manga <Cuenta total={titulos.length} />
              </h2>
              <div className="gr g5">
                {titulos.map((titulo) => (
                  <Tarjeta
                    key={`${titulo.mediaType}-${titulo.id}`}
                    titulo={titulo}
                    meta={meta(titulo)}
                    onAbrir={abrirFicha}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <TitleDetailModal {...ficha} />
    </>
  );
};

export default Search;
