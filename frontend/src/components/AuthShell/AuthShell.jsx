import { Link } from "react-router-dom";
import Clouds from "../Clouds/Clouds";

// Marco compartido de Login y Registro: formulario a la izquierda y una escena
// de anime con dos personajes a la derecha (solo en pantallas grandes).
const AuthShell = ({
  title,
  subtitle,
  tagline,
  altText,
  altLabel,
  altTo,
  characters,
  children,
}) => (
  <main className="flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4 py-10">
    <div className="rise-in grid w-full max-w-5xl overflow-hidden border-[5px] border-ink bg-white lg:grid-cols-[1fr_1.05fr]">
      <div
        aria-hidden="true"
        className="anime-sky relative h-36 overflow-hidden border-b-[5px] border-ink lg:hidden"
      >
        <Clouds className="absolute inset-x-0 bottom-0 h-2/3 w-full" />
        <img
          src={characters[0]}
          alt=""
          className="absolute bottom-0 left-1/2 h-32 -translate-x-1/2"
        />
      </div>

      <div className="p-6 sm:p-10 lg:p-12">
        <h1 className="text-3xl leading-[1.15] sm:text-4xl">{title}</h1>
        <p className="mt-3 text-ink-soft">{subtitle}</p>

        {children}

        <p className="mt-6 text-ink-soft">
          {altText}{" "}
          <Link
            to={altTo}
            className="font-extrabold text-accent underline decoration-2 underline-offset-4 hover:text-ink"
          >
            {altLabel}
          </Link>
        </p>
      </div>

      <div
        aria-hidden="true"
        className="anime-sky relative hidden min-h-[560px] overflow-hidden border-l-[5px] border-ink lg:block"
      >
        <Clouds className="absolute inset-x-0 bottom-0 h-[45%] w-full" />

        <p className="anime-title kanji absolute inset-x-0 top-10 text-center text-5xl">
          {tagline}
        </p>

        <div className="absolute -left-4 bottom-6 w-[62%]">
          <img src={characters[0]} alt="" className="float w-full" />
        </div>
        <div className="absolute -right-4 top-32 w-[52%]">
          <img
            src={characters[1]}
            alt=""
            className="float w-full [animation-delay:-2.4s]"
          />
        </div>
      </div>
    </div>
  </main>
);

export default AuthShell;
