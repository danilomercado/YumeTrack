export const REACCIONES = [
  { key: "like", glifo: "❤️", nombre: "Me encanta" },
  { key: "laugh", glifo: "😂", nombre: "Me divierte" },
  { key: "wow", glifo: "😮", nombre: "Me asombra" },
  { key: "sad", glifo: "😢", nombre: "Me entristece" },
  { key: "fire", glifo: "🔥", nombre: "Fuego" },
];

// El comentario como queda al tocar una reacción: hay una por persona, y repetir
// la propia la quita.
export default function reaccionar(comentario, key) {
  const previa = comentario.myReaction;
  const nueva = previa === key ? null : key;
  const cuentas = new Map(comentario.reactions.map((r) => [r.key, r.count]));
  if (previa) cuentas.set(previa, (cuentas.get(previa) ?? 1) - 1);
  if (nueva) cuentas.set(nueva, (cuentas.get(nueva) ?? 0) + 1);

  return {
    ...comentario,
    myReaction: nueva,
    reactions: [...cuentas]
      .filter(([, count]) => count > 0)
      .map(([clave, count]) => ({ key: clave, count })),
  };
}
