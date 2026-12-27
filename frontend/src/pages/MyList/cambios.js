// Lo que se manda al guardar una fila.
export const aGuardar = (fila) => ({
  status: Number(fila.status),
  progress: Number(fila.progress) || 0,
  score: fila.score === "" || fila.score === null ? null : Number(fila.score),
  isFavorite: Boolean(fila.isFavorite),
  notes: fila.notes?.trim() || null,
});

export const cambio = (fila, guardada) =>
  Boolean(guardada) && JSON.stringify(aGuardar(fila)) !== JSON.stringify(aGuardar(guardada));

// Número escrito a mano, recortado a [0, tope]; vacío se deja vacío.
export const acotar = (texto, tope) => {
  if (texto === "") return "";
  const n = Math.max(0, Number(texto));
  return tope ? Math.min(n, tope) : n;
};
