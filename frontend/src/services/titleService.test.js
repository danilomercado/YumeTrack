import { describe, expect, it } from "vitest";
import { normalizeTitle } from "./titleService";

describe("normalizeTitle", () => {
  it("conserva el fondo, la portada grande y el título en japonés", () => {
    const result = normalizeTitle({
      id: 1,
      coverImage: "fondo.jpg",
      coverIsSmall: false,
      posterImageLarge: "grande.jpg",
      titleJa: "進撃の巨人",
    });

    expect(result).toMatchObject({
      coverImage: "fondo.jpg",
      coverIsSmall: false,
      posterImageLarge: "grande.jpg",
      titleJa: "進撃の巨人",
    });
  });

  it("acepta coverImageUrl y deja null lo que no viene", () => {
    expect(normalizeTitle({ id: 1, coverImageUrl: "guardado.jpg" })).toMatchObject({
      coverImage: "guardado.jpg",
      coverIsSmall: null,
      posterImageLarge: null,
      titleJa: null,
    });
    expect(normalizeTitle({ id: 2 }).coverImage).toBeNull();
  });
});
