import { useState } from "react";
import Libro from "../../diseno/Libro";
import Segmentos from "../../diseno/Segmentos";
import Tarjeta from "../../diseno/Tarjeta";
import aTitulo from "../../utils/aTitulo";
import { ESTADOS } from "../../utils/estados";

const meta = (fila) => {
  const unidad = fila.mediaType?.toLowerCase() === "manga" ? "cap" : "ep";
  return [
    ESTADOS[fila.status] ?? "Sin estado",
    `${fila.progress ?? 0} ${unidad}`,
    fila.score != null ? `★ ${fila.score}` : null,
  ]
    .filter(Boolean)
    .join(", ");
};

// Sin favoritos, esa pestaña no aparece.
const Pestanas = ({ nombre, titulos, onAbrir }) => {
  const favoritos = titulos.filter((t) => t.isFavorite).slice(0, 3);
  const [elegida, setElegida] = useState("favoritos");
  const activa = favoritos.length ? elegida : "lista";
  const clase = (valor) => (activa === valor ? "tp on" : "tp");
  const opciones = [
    ...(favoritos.length ? [{ valor: "favoritos", texto: "Favoritos" }] : []),
    { valor: "lista", texto: "Lista pública" },
  ];

  return (
    <section className="sec w tabs">
      <Segmentos
        etiqueta={`Perfil de ${nombre}`}
        opciones={opciones}
        valor={activa}
        onCambiar={setElegida}
      />
      {favoritos.length > 0 && (
        <div className={clase("favoritos")}>
          <div className="gr bks">
            {favoritos.map((fila) => (
              <Libro key={fila.id} titulo={aTitulo(fila)} onAbrir={onAbrir} />
            ))}
          </div>
        </div>
      )}
      <div className={clase("lista")}>
        {titulos.length ? (
          <div className="gr">
            {titulos.map((fila) => (
              <div key={fila.id} className="publica">
                <Tarjeta titulo={aTitulo(fila)} meta={meta(fila)} onAbrir={onAbrir} />
                {fila.notes && <p className="opinion">{fila.notes}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="vac">Este usuario todavía no tiene títulos en su lista pública.</p>
        )}
      </div>
    </section>
  );
};

export default Pestanas;
