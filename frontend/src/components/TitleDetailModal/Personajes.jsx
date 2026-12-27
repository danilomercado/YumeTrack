import Cara from "../../diseno/Cara";
import { getTitleCharactersRequest } from "../../services/titleService";
import usePedido from "./usarPedido";

// Sin datos (o si falla el pedido) la sección no se muestra.
const Personajes = ({ kitsuId, mediaType }) => {
  const { datos } = usePedido(
    () => getTitleCharactersRequest(kitsuId, mediaType),
    `${mediaType}-${kitsuId}`,
  );

  if (!datos?.length) return null;

  return (
    <>
      <h2>Personajes</h2>
      <ul className="prs">
        {datos.map((personaje) => (
          <li key={personaje.id}>
            <Cara
              nombre={personaje.name}
              src={personaje.imageUrl}
              clase={personaje.role === "main" ? "mn" : undefined}
            />
            <small>{personaje.name}</small>
          </li>
        ))}
      </ul>
    </>
  );
};

export default Personajes;
