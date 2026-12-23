// Cabecera de página: título sobre celeste con una estampa en tinta de fondo y
// una esquina amarilla en diagonal con un kanji flotante, como la portada de un tomo.
const PageBanner = ({ title, subtitle, kanji, image, children }) => (
  <section className="rise-in relative mb-8 overflow-hidden border-[5px] border-ink bg-sky">
    {image && (
      <img
        src={image}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-y-0 right-0 h-full w-3/4 object-cover opacity-30 mix-blend-multiply grayscale [mask-image:linear-gradient(to_left,black_40%,transparent)]"
      />
    )}

    <div className="relative z-10 max-w-3xl px-5 py-8 sm:px-10 sm:py-10 md:w-[62%]">
      <h1 className="text-3xl leading-[1.15] text-accent sm:text-5xl">
        {title}
      </h1>

      {subtitle && (
        <p className="mt-3 max-w-xl font-bold leading-relaxed sm:text-lg">
          {subtitle}
        </p>
      )}

      {children}
    </div>

    <div
      aria-hidden="true"
      className="banner-slant absolute inset-y-0 right-0 hidden w-[36%] overflow-hidden bg-ink pl-2 md:block"
    >
      <div className="banner-slant h-full bg-sun">
        <span className="manga float flex h-full select-none items-center justify-center pl-8 text-[9rem] leading-none text-ink">
          {kanji}
        </span>
      </div>
    </div>
  </section>
);

export default PageBanner;
