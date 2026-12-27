import { describe, expect, it } from "vitest";
import repartirBarras from "./repartirBarras";

const suma = (xs) => xs.reduce((a, b) => a + b, 0);

describe("repartirBarras", () => {
  it("una barra por título hasta 60", () => {
    expect(repartirBarras([21, 6, 14, 4, 3])).toEqual([21, 6, 14, 4, 3]);
  });

  it("con más, reparte 60 en proporción", () => {
    expect(repartirBarras([100, 50, 50])).toEqual([30, 15, 15]);
    expect(suma(repartirBarras([41, 37, 23]))).toBe(60);
  });

  it("no hace desaparecer un estado chico ni inventa uno vacío", () => {
    const barras = repartirBarras([500, 1, 0, 1]);
    expect(barras).toEqual([58, 1, 0, 1]);
  });
});
