import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Cara from "./Cara";
import Libro from "./Libro";
import MeGusta from "./MeGusta";
import Tarjeta from "./Tarjeta";
import textoLomo from "./textoLomo";
import textoMeta from "./textoMeta";

const titulo = { title: "Berserk", mediaType: "Manga", status: "En emisión", posterImage: "p.jpg" };

describe("piezas", () => {
  it.each([
    [{ mediaType: "Anime", status: "Finalizado", episodeCount: 12 }, "Finalizado, 12 eps"],
    [{ mediaType: "Anime", status: "En emisión" }, "En emisión"],
    [{ mediaType: "Manga", status: "En emisión" }, "En publicación"],
    [{ mediaType: "Manga" }, ""],
  ])("textoMeta %o", (datos, esperado) => {
    expect(textoMeta(datos)).toBe(esperado);
  });

  it.each([
    ["ベルセルク", "ベルセルク"],
    ["葬送のフリーレン～魔法使い", "葬送のフリーレン"],
    ["Jujutsu Kaisen", "Jujutsu"],
    ["ああああああああああああああ", "あああああああああああ"],
  ])("textoLomo corta %s", (texto, esperado) => {
    expect(textoLomo(texto)).toBe(esperado);
  });

  it("Tarjeta y Libro abren el título tocado", async () => {
    const onAbrir = vi.fn();
    render(
      <>
        <Tarjeta titulo={titulo} onAbrir={onAbrir} />
        <Libro titulo={titulo} onAbrir={onAbrir} />
      </>,
    );
    for (const boton of screen.getAllByRole("button", { name: "Berserk" })) {
      await userEvent.click(boton);
      expect(onAbrir).toHaveBeenLastCalledWith(titulo, boton);
    }
    expect(onAbrir).toHaveBeenCalledTimes(2);
  });

  it("MeGusta muestra estado y cantidad y avisa el toque", async () => {
    const onCambiar = vi.fn();
    render(<MeGusta activo={false} cantidad={3} onCambiar={onCambiar} />);
    const boton = screen.getByRole("button", { name: "Me gusta" });

    expect(boton).toHaveAttribute("aria-pressed", "false");
    expect(boton).toHaveTextContent("3");
    await userEvent.click(boton);
    expect(onCambiar).toHaveBeenCalledOnce();
  });

  it("Cara muestra la inicial si no hay foto o si falla", () => {
    const { container, rerender } = render(<Cara nombre="sofi" />);
    expect(container).toHaveTextContent("S");

    rerender(<Cara nombre="sofi" src="rota.jpg" />);
    fireEvent.error(container.querySelector("img"));
    expect(container).toHaveTextContent("S");
  });
});
