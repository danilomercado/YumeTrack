import { useState } from "react";

const SLIDES = 6;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Destacado rotativo: el avance lo marca la barra de progreso (al terminar su
// animación pasa al siguiente), así pausar la barra pausa también el avance.
const Spotlight = ({ titles, onOpen }) => {
  const items = titles.slice(0, SLIDES);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion] = useState(prefersReducedMotion);

  if (!items.length) return null;

  const current = items[index];
  const isManga = current.mediaType?.toLowerCase() === "manga";

  const next = () => setIndex((value) => (value + 1) % items.length);
  const previous = () =>
    setIndex((value) => (value - 1 + items.length) % items.length);

  const arrowClass =
    "springy-bounce absolute top-36 md:top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-4 border-ink bg-white text-ink hover:scale-110 hover:bg-sun";

  return (
    <section
      aria-label="Destacados"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative mb-12 overflow-hidden border-[5px] border-ink bg-sakura"
    >
      <div
        key={current.id}
        className="relative grid items-center gap-6 px-6 py-6 sm:px-16 sm:py-10 md:grid-cols-[210px_1fr]"
      >
        {current.posterImage ? (
          <img
            src={current.posterImage}
            alt={current.title}
            className="spot-pop mx-auto w-40 rounded-2xl border-4 border-ink object-cover md:w-full"
          />
        ) : (
          <div className="kanji mx-auto flex aspect-[2/3] w-40 items-center justify-center rounded-2xl bg-mist text-6xl text-ink/40 md:w-full">
            夢
          </div>
        )}

        <div className="spot-pop [animation-delay:120ms]">
          <span className="inline-flex items-center rounded-full bg-sun px-3 py-1 font-extrabold text-ink">
            Puesto {index + 1} de la temporada
          </span>

          <h2 className="mt-3 line-clamp-2 text-3xl leading-[1.1] text-ink sm:text-5xl">
            {current.title}
          </h2>

          <p className="mt-3 line-clamp-3 max-w-2xl text-sm leading-relaxed text-ink sm:text-base">
            {current.synopsis || "Sin sinopsis disponible."}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpen(current)}
              className="springy-bounce rounded-full bg-accent px-7 py-3.5 text-sm font-bold text-white hover:-rotate-2 hover:scale-105 hover:bg-accent-hover"
            >
              {isManga ? "Ver ficha del manga" : "Ver ficha del anime"}
            </button>

            <span className="text-[13px] text-ink">
              {[
                current.status,
                current.episodeCount && `${current.episodeCount} eps`,
                current.chapterCount && `${current.chapterCount} caps`,
              ]
                .filter(Boolean)
                .join(", ")}
            </span>
          </div>
        </div>
      </div>

      {items.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Anterior"
            onClick={previous}
            className={`${arrowClass} left-2 sm:left-3`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 5l-7 7 7 7"
              />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Siguiente"
            onClick={next}
            className={`${arrowClass} right-2 sm:right-3`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </>
      )}

      <div className="relative flex gap-2 px-6 pb-6 sm:px-16">
        {items.map((item, position) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Ver ${item.title}`}
            title={item.title}
            onClick={() => setIndex(position)}
            className="h-6 flex-1"
          >
            <span className="block h-2 overflow-hidden rounded-full bg-white">
              {position < index || (position === index && reduceMotion) ? (
                <span className="block h-full w-full bg-accent" />
              ) : position === index ? (
                <span
                  key={`bar-${index}`}
                  onAnimationEnd={next}
                  style={{ animationPlayState: paused ? "paused" : "running" }}
                  className="spot-progress block h-full w-full bg-accent"
                />
              ) : null}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default Spotlight;
