// La persona pidió menos movimiento en su sistema: nada se mueve solo.
export default function calma() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}
