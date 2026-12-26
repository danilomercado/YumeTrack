import calma from "./calma";

// Nueve pétalos en círculo que salen de un botón.
export default function lanzarPetalos(boton) {
  if (calma()) return;

  for (let i = 0; i < 9; i++) {
    const petalo = document.createElement("i");
    if (!petalo.animate) return;
    petalo.className = "pt1";
    boton.append(petalo);
    const angulo = (i / 9) * 6.28;
    const radio = 26 + (i % 3) * 12;
    petalo.animate(
      [
        { transform: "translate(-50%,-50%) scale(.5)", opacity: 1 },
        {
          transform: `translate(${Math.cos(angulo) * radio}px,${Math.sin(angulo) * radio}px) rotate(200deg)`,
          opacity: 0,
        },
      ],
      { duration: 600, easing: "cubic-bezier(.23,1,.32,1)" },
    ).onfinish = () => petalo.remove();
  }
}
