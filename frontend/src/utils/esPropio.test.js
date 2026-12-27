import { describe, expect, it } from "vitest";
import esPropio from "./esPropio";

describe("esPropio", () => {
  it("reconoce por id o, si la sesión no lo trae, por el nombre", () => {
    expect(esPropio({ id: 3 }, { userId: 3 })).toBe(true);
    expect(esPropio({ id: null, userName: "Dani" }, { userId: 3, userName: " dani " })).toBe(true);
  });

  it("no marca como propio lo ajeno, lo incompleto ni sin sesión", () => {
    expect(esPropio({ id: 3, userName: "dani" }, { userId: 4, userName: "sofi" })).toBe(false);
    expect(esPropio({ userName: "dani" }, {})).toBe(false);
    expect(esPropio({}, { userName: "sofi" })).toBe(false);
    expect(esPropio(null, { userName: "sofi" })).toBe(false);
  });
});
