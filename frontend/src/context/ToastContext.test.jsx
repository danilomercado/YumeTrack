import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider, useToast } from "./ToastContext";

const Prueba = () => {
  const { toast } = useToast();
  return (
    <>
      <button type="button" onClick={() => toast("Cambios guardados")}>
        Bien
      </button>
      <button type="button" onClick={() => toast("No se pudo guardar", "error")}>
        Mal
      </button>
    </>
  );
};

const tocar = (nombre) => fireEvent.click(screen.getByRole("button", { name: nombre }));
const pasar = (ms) => act(() => vi.advanceTimersByTime(ms));

describe("avisos", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const montar = () => {
    render(
      <ToastProvider>
        <Prueba />
      </ToastProvider>,
    );
    return screen.getByRole("status");
  };

  it("se muestra dentro de .yt y se va a los 2,6 s", () => {
    const aviso = montar();
    expect(aviso).not.toHaveClass("on");

    tocar("Bien");
    expect(aviso).toHaveTextContent("Cambios guardados");
    expect(aviso).toHaveClass("toast", "on");
    expect(aviso.parentElement).toHaveClass("yt");

    pasar(2599);
    expect(aviso).toHaveClass("on");
    pasar(1);
    expect(aviso).not.toHaveClass("on");
  });

  it("el nuevo reemplaza al anterior y vuelve a contar; el error se distingue", () => {
    const aviso = montar();
    tocar("Bien");
    pasar(2000);
    tocar("Mal");

    expect(aviso).toHaveTextContent("No se pudo guardar");
    expect(aviso).toHaveClass("error", "on");
    pasar(2000);
    expect(aviso).toHaveClass("on");
    pasar(600);
    expect(aviso).not.toHaveClass("on");
  });
});
