import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import Segmentos from "./Segmentos";

const OPCIONES = [
  { valor: "global", texto: "Feed global" },
  { valor: "siguiendo", texto: "Siguiendo" },
];

// jsdom no calcula medidas: cada botón mide según su posición.
const medir = (propiedad, valor) =>
  Object.defineProperty(HTMLElement.prototype, propiedad, {
    configurable: true,
    get() {
      return valor([...this.parentElement.querySelectorAll("button")].indexOf(this));
    },
  });

describe("Segmentos con su indicador", () => {
  beforeAll(() => {
    medir("offsetWidth", (i) => 100 + i * 10);
    medir("offsetLeft", (i) => i * 100);
  });
  afterAll(() => {
    delete HTMLElement.prototype.offsetWidth;
    delete HTMLElement.prototype.offsetLeft;
  });

  const Prueba = ({ inicial }) => {
    const [valor, setValor] = useState(inicial);
    return <Segmentos opciones={OPCIONES} valor={valor} onCambiar={setValor} etiqueta="Feed" />;
  };

  it("marca la opción activa y mueve el indicador al cambiar", async () => {
    const { container } = render(<Prueba inicial="global" />);
    const marca = container.querySelector("u.ind");
    expect(marca.style.width).toBe("100px");

    await userEvent.click(screen.getByRole("button", { name: "Siguiendo" }));

    expect(screen.getByRole("button", { name: "Siguiendo" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Feed global" })).toHaveAttribute("aria-pressed", "false");
    expect(marca.style.width).toBe("110px");
    expect(marca.style.transform).toBe("translateX(100px)");
  });

  it("sin opción activa el indicador no se ve", () => {
    const { container } = render(<Prueba inicial={null} />);
    expect(container.querySelector("u.ind").style.opacity).toBe("0");
  });
});
