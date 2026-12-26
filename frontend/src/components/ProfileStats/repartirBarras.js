// Cuántas barras le tocan a cada estado: una por título hasta `tope`; con más,
// `tope` repartidas en proporción (restos mayores) sin que un estado desaparezca.
export default function repartirBarras(cantidades, tope = 60) {
  const total = cantidades.reduce((suma, n) => suma + n, 0);
  if (total <= tope) return cantidades;

  const exactas = cantidades.map((n) => (n / total) * tope);
  const barras = exactas.map((x) => (x ? Math.max(1, Math.floor(x)) : 0));
  let faltan = tope - barras.reduce((suma, n) => suma + n, 0);

  const porResto = exactas
    .map((x, i) => [x - Math.floor(x), i])
    .sort((a, b) => b[0] - a[0]);
  for (let k = 0; faltan > 0; k += 1, faltan -= 1) barras[porResto[k][1]] += 1;
  // Los mínimos de 1 pueden pasarse del tope: se le saca a los estados más grandes.
  for (; faltan < 0; faltan += 1) barras[barras.indexOf(Math.max(...barras))] -= 1;

  return barras;
}
