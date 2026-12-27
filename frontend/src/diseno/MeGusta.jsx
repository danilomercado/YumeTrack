import { Corazon } from "./iconos";
import lanzarPetalos from "./petalos";

// Corazón de me gusta o favorito. Al marcarlo salen pétalos.
const MeGusta = ({ activo, cantidad, onCambiar, etiqueta = "Me gusta", tamano = 20 }) => (
  <button
    type="button"
    className="like"
    aria-pressed={activo}
    aria-label={etiqueta}
    onClick={(event) => {
      if (!activo) lanzarPetalos(event.currentTarget);
      onCambiar(event);
    }}
  >
    <Corazon tamano={tamano} />
    {cantidad !== undefined && <span>{cantidad}</span>}
  </button>
);

export default MeGusta;
