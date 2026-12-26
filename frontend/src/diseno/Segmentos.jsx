import calma from "./calma";
import Indicador from "./Indicador";

const Segmentos = ({ opciones, valor, onCambiar, etiqueta, vidrio = true }) => {
  const elegir = (event, nuevo) => {
    const boton = event.currentTarget;
    boton.parentElement.scrollTo?.({
      left: boton.offsetLeft - 40,
      behavior: calma() ? "auto" : "smooth",
    });
    onCambiar(nuevo);
  };

  return (
    <div className={vidrio ? "seg glass" : "seg"} role="group" aria-label={etiqueta}>
      <Indicador clave={valor} />
      {opciones.map((opcion) => (
        <button
          key={opcion.valor}
          type="button"
          aria-pressed={opcion.valor === valor}
          onClick={(event) => elegir(event, opcion.valor)}
        >
          {opcion.texto}
        </button>
      ))}
    </div>
  );
};

export default Segmentos;
