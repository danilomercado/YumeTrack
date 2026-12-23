// `manga`: usa la letra de tinta para las secciones que son solo de manga.
const SectionHeader = ({
  title,
  subtitle,
  kanji,
  live,
  manga = false,
  actionLabel,
  onAction,
}) => (
  <div className="reveal relative mb-4 flex items-end justify-between gap-4">
    {kanji && (
      <span
        aria-hidden="true"
        className="manga pointer-events-none absolute -top-8 right-0 select-none text-8xl leading-none text-ink/[0.07]"
      >
        {kanji}
      </span>
    )}

    <div className="relative">
      <h2
        className={`flex items-center gap-3 text-2xl leading-tight sm:text-4xl ${manga ? "manga" : ""}`}
      >
        {live && (
          <span aria-hidden="true" className="relative flex h-3 w-3 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-accent" />
          </span>
        )}
        {title}
      </h2>
      {subtitle && <p className="mt-1.5 text-ink-soft">{subtitle}</p>}
    </div>

    {actionLabel && (
      <button
        type="button"
        onClick={onAction}
        className="relative min-h-11 whitespace-nowrap font-extrabold underline decoration-[3px] underline-offset-4 hover:text-accent"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default SectionHeader;
