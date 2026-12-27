import { useState } from "react";
import Resena from "../../components/Resena/Resena";
import Libro from "../../diseno/Libro";
import Segmentos from "../../diseno/Segmentos";
import Tarjeta from "../../diseno/Tarjeta";
import aTitulo from "../../utils/aTitulo";
import { ESTADOS } from "../../utils/estados";
import Bio from "./Bio";

const PESTANAS = ["Favoritos", "Lo que otros ven", "Últimas reseñas", "Bio"].map(
  (texto, valor) => ({ valor, texto }),
);

const meta = ({ status, score }) =>
  [ESTADOS[status] ?? "Sin estado", score != null ? `★ ${score}` : null]
    .filter(Boolean)
    .join(", ");

const Grilla = ({ clase = "gr", filas, vacio, children }) =>
  filas.length ? (
    <div className={clase}>{filas.map(children)}</div>
  ) : (
    <p className="vac">{vacio}</p>
  );

const Pestanas = ({ titulos, perfil, avatarUrl, onAbrir, onBio }) => {
  const [activa, setActiva] = useState(0);
  const clase = (i) => (activa === i ? "tp on" : "tp");
  const favoritos = titulos.filter((t) => t.isFavorite).slice(0, 6);
  const resenas = titulos.filter((t) => t.notes?.trim()).slice(0, 6);

  return (
    <section className="sec w tabs">
      <Segmentos etiqueta="Tu perfil" opciones={PESTANAS} valor={activa} onCambiar={setActiva} />
      <div className={clase(0)}>
        <Grilla clase="gr bks" filas={favoritos} vacio="Todavía no tenés favoritos.">
          {(fila) => <Libro key={fila.id} titulo={aTitulo(fila)} onAbrir={onAbrir} />}
        </Grilla>
      </div>
      <div className={clase(1)}>
        <Grilla filas={titulos.slice(0, 6)} vacio="Todavía no tenés títulos en tu lista.">
          {(fila) => (
            <Tarjeta key={fila.id} titulo={aTitulo(fila)} meta={meta(fila)} onAbrir={onAbrir} />
          )}
        </Grilla>
      </div>
      <div className={clase(2)}>
        <Grilla clase="revs" filas={resenas} vacio="Todavía no escribiste ninguna reseña.">
          {(fila) => (
            <Resena
              key={fila.id}
              // La lista no trae fecha ni me gusta de la reseña.
              item={{
                ...fila,
                userTitleId: fila.id,
                userId: perfil.id,
                userName: perfil.userName,
                avatarUrl,
                review: fila.notes,
                likesCount: 0,
              }}
            />
          )}
        </Grilla>
      </div>
      <div className={clase(3)}>
        <Bio guardada={perfil.bio ?? ""} avatarUrl={avatarUrl} onGuardada={onBio} />
      </div>
    </section>
  );
};

export default Pestanas;
