import TitleCard from "../TitleCard/TitleCard";

const TitleGrid = ({ titles = [], onSelectTitle }) => {
  if (!titles.length) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center text-ink-soft border-[3px] border-ink">
        No hay títulos para mostrar.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
      {titles.map((title, index) => (
        <TitleCard
          key={`${title.mediaType}-${title.id}`}
          index={index}
          title={title}
          onClick={() => onSelectTitle(title)}
        />
      ))}
    </div>
  );
};

export default TitleGrid;
