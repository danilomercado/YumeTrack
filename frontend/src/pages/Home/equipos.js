// Equipos del inicio: [imagen, x desde el centro del torii, alto, lado por el
// que sale, 1 si va adelante]. El orden dentro del equipo es el de las capas.
export const EQUIPOS = [
  [["gojo", -34, 62, -1, 0], ["itachi", 4, 62, 1, 0], ["gon", -17, 46, -1, 1], ["narutito", 22, 41, 1, 1]],
  [["goku", -34, 82, 1, 0], ["luffy", -60, 48, -1, 1], ["anya", 6, 50, 1, 1]],
  [["gojos", -10, 72, 1, 0], ["itadori", -58, 74, -1, 1]],
  [["jotaro", -52, 72, -1, 0], ["ichigo", -4, 78, 1, 0], ["deku", -26, 42, -1, 1]],
  [["kimetsu", -66, 57, 1, 1]],
  [["thorfinn", -52, 74, -1, 0], ["edward", 2, 60, 1, 1], ["levi", -34, 40, -1, 1]],
  [["kaneki", -56, 72, -1, 0], ["sailor", -8, 86, 1, 0], ["senku", -26, 46, -1, 1]],
];

// Pétalos de la escena: [left %, ancho px, duración s, espera s, deriva px].
export const PETALOS = [
  [8, 12, 9, 1.2, 40],
  [22, 9, 11, 3.5, -30],
  [38, 14, 10, 0.8, 50],
  [55, 10, 12, 5, -45],
  [70, 13, 9.5, 2.4, 35],
  [86, 9, 11.5, 6.5, -35],
];
