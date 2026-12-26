import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Fondo from "./Fondo";

const titulo = {
  coverImage: "ancho.jpg",
  coverIsSmall: false,
  posterImageLarge: "grande.jpg",
  posterImage: "chica.jpg",
};

const pintar = (datos) => render(<Fondo titulo={datos} />).container.firstChild;

describe("Fondo", () => {
  it("usa el fondo ancho sin trama", () => {
    const img = pintar(titulo);
    expect(img).toHaveAttribute("src", "ancho.jpg");
    expect(img).toHaveAttribute("class", "art");
  });

  it("pone trama si el fondo es chico", () => {
    expect(pintar({ ...titulo, coverIsSmall: true })).toHaveAttribute("class", "art trama");
  });

  it("sin fondo usa la portada grande", () => {
    const img = pintar({ ...titulo, coverImage: "" });
    expect(img).toHaveAttribute("src", "grande.jpg");
    expect(img).toHaveAttribute("class", "art sinb");
  });

  it("acepta las filas que traen ...ImageUrl", () => {
    expect(pintar({ coverImageUrl: null, posterImageUrl: "fila.jpg" })).toHaveAttribute("src", "fila.jpg");
  });

  it("si las imágenes fallan cae al respaldo siguiente y al final al recuadro", () => {
    const { container } = render(<Fondo titulo={titulo} />);
    for (const siguiente of ["grande.jpg", "chica.jpg"]) {
      fireEvent.error(container.querySelector("img"));
      expect(container.querySelector("img")).toHaveAttribute("src", siguiente);
    }
    fireEvent.error(container.querySelector("img"));

    expect(container.querySelector("img")).toBeNull();
    expect(container.firstChild).toHaveTextContent("夢");
  });
});
