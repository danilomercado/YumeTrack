import { Link } from "react-router-dom";
import { formatRelativeTime } from "../../utils/formatRelativeTime";

const VERBS = {
  started: ["empezó a", "ver", "leer"],
  completed: ["terminó de", "ver", "leer"],
  planned: ["quiere", "ver", "leer"],
};

const describe = (type, isManga) => {
  const [lead, watch, read] = VERBS[type] ?? ["agregó", "", ""];
  return `${lead} ${isManga ? read : watch}`.trim();
};

const badge = (type, isManga) => {
  if (type === "completed") return "Terminado";
  if (type === "started") return isManga ? "Leyendo" : "Viendo";
  return "En lista";
};

const ActivityCard = ({ item, index = 0 }) => {
  const isManga = item.mediaType?.toLowerCase() === "manga";

  return (
    <article
      style={{ "--i": Math.min(index, 9) }}
      className="stagger-item flex items-center gap-3 rounded-2xl bg-white p-3 border-[3px] border-ink"
    >
      {item.posterImageUrl ? (
        <img
          src={item.posterImageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-16 w-11 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="kanji flex h-16 w-11 shrink-0 items-center justify-center rounded-lg bg-mist text-xl text-ink/40">
          夢
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-sm text-ink-soft">
          <Link
            to={`/profile/${item.userName}`}
            className="font-bold text-ink hover:text-accent"
          >
            {item.userName}
          </Link>{" "}
          {describe(item.type, isManga)}{" "}
          <span className="font-bold text-ink">{item.titleName}</span>
        </p>
        <p className="mt-1 text-[13px] text-ink-soft">
          {formatRelativeTime(item.createdAt)}
        </p>
      </div>

      <span
        className={`shrink-0 rounded-full px-3 py-1 text-[13px] font-bold ${
          item.type === "completed"
            ? "bg-ink text-white"
            : item.type === "started"
              ? "bg-accent text-white"
              : "bg-mist text-ink-soft"
        }`}
      >
        {badge(item.type, isManga)}
      </span>
    </article>
  );
};

export default ActivityCard;
