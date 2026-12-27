import { useSyncExternalStore } from "react";
import calma from "./calma";

const suscribir = (avisar) => {
  const consulta = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  consulta?.addEventListener("change", avisar);
  return () => consulta?.removeEventListener("change", avisar);
};

// Como `calma()`, pero vuelve a dibujar si la preferencia cambia en vivo.
export default function useCalma() {
  return useSyncExternalStore(suscribir, calma);
}
