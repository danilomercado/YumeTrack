// "Miembro desde …", o `respaldo` si la fecha falta o no se entiende.
export default function miembroDesde(createdAt, respaldo) {
  const fecha = createdAt ? new Date(createdAt) : null;
  if (!fecha || Number.isNaN(fecha.getTime())) return respaldo;
  return `Miembro desde ${fecha.toLocaleDateString()}`;
}
