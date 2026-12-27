import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import crearResorte from "./resorte";

describe("crearResorte", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] }));
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("llega al objetivo de a pasos y se queda quieto", () => {
    const valores = [];
    crearResorte(140, 14, (x) => valores.push(x)).a(10);
    vi.advanceTimersByTime(5000);

    expect(valores.length).toBeGreaterThan(10);
    expect(valores[0]).toBeLessThan(10);
    expect(valores.at(-1)).toBe(10);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("con menos movimiento salta directo al objetivo", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const aplicar = vi.fn();
    crearResorte(140, 14, aplicar).a(10);

    expect(aplicar).toHaveBeenCalledExactlyOnceWith(10);
  });

  it("parar corta el movimiento", () => {
    const aplicar = vi.fn();
    const resorte = crearResorte(140, 14, aplicar);
    resorte.a(10);
    resorte.parar();
    vi.advanceTimersByTime(1000);

    expect(aplicar).not.toHaveBeenCalled();
  });
});
