import { useEffect, useState } from "react";
import useCalma from "../../diseno/usarCalma";
import useEntrada from "../../diseno/usarEntrada";
import { getProfileStatsRequest } from "../../services/socialService";
import repartirBarras from "./repartirBarras";

// Campo de la API, nombre y color (clase de yume.css).
const ESTADOS = [
  ["completed", "Completados", "c"],
  ["watching", "En curso", "v"],
  ["planned", "Pendientes", "p"],
  ["onHold", "En pausa", "s"],
  ["dropped", "Abandonados", "x"],
];

// Alturas del diseño: solo dan ritmo, cada barra es un título.
const ALTOS = [92, 100, 86, 96, 90, 100, 82];

const Numeros = ({ stats }) => {
  const seccion = useEntrada(true, useCalma());
  const presentes = ESTADOS.filter(([campo]) => stats[campo] > 0);
  const barras = repartirBarras(presentes.map(([campo]) => stats[campo]));
  const resumen = presentes
    .map(([campo, nombre]) => `${stats[campo]} ${nombre.toLowerCase()}`)
    .join(", ");

  return (
    <section ref={seccion} className="sec w num">
      <h2>En números</h2>
      <div className="est" role="img" aria-label={resumen}>
        {presentes.flatMap(([campo, , clase], n) =>
          Array.from({ length: barras[n] }, (_, i) => (
            <i
              key={`${campo}-${i}`}
              className={clase}
              style={{ "--h": `${ALTOS[(i * 3 + barras[n]) % 7]}%` }}
            />
          )),
        )}
      </div>
      <ul className="lg">
        {presentes.map(([campo, nombre, clase]) => (
          <li key={campo}>
            <i className={clase} />
            {nombre} <b>{stats[campo]}</b>
          </li>
        ))}
      </ul>
      <div className="tri">
        <p>
          <b>{stats.averageScore !== null ? `★ ${stats.averageScore}` : "–"}</b>
          Nota promedio
        </p>
        <p>
          <b>{stats.reviews}</b>Reseñas
        </p>
        <p>
          <b>{stats.anime}</b>Anime
        </p>
        <p>
          <b>{stats.manga}</b>Manga
        </p>
      </div>
    </section>
  );
};

// Resumen de la lista de alguien. Sin datos, o si falla el pedido, no se muestra.
const ProfileStats = ({ username }) => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!username) return undefined;

    let cancelled = false;

    getProfileStatsRequest(username)
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [username]);

  if (!stats || stats.total === 0) return null;

  return <Numeros stats={stats} />;
};

export default ProfileStats;
