const SectionHeader = ({
  title,
  subtitle,
  kanji,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="reveal relative mb-4 flex items-end justify-between gap-4">
      {kanji && (
        <span
          aria-hidden="true"
          className="kanji pointer-events-none absolute -top-6 right-0 select-none text-8xl leading-none text-white/[0.04]"
        >
          {kanji}
        </span>
      )}

      <div className="relative flex gap-3">
        <span
          aria-hidden="true"
          className="w-1 shrink-0 rounded-sm bg-accent"
        />
        <div>
          <h2 className="text-2xl text-paper sm:text-3xl">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
        </div>
      </div>

      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="whitespace-nowrap text-sm font-bold text-accent-soft transition hover:text-paper"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default SectionHeader;
