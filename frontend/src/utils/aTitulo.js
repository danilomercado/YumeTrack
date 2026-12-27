import { normalizeTitle } from "../services/titleService";

// Fila de una lista → título para las piezas y la ficha. El id que sirve ahí es
// el de Kitsu (`externalId`), no el de la fila, y `status` es el de la lista.
export default function aTitulo(fila) {
  return normalizeTitle({ ...fila, id: fila.externalId, status: null });
}
