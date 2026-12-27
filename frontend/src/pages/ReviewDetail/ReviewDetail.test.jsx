import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createCommentRequest,
  deleteCommentRequest,
  getCommentsRequest,
  reactToCommentRequest,
} from "../../services/commentsService";
import { getReviewDetailRequest, toggleLikeRequest } from "../../services/feedService";
import ReviewDetail from "./ReviewDetail";

vi.mock("../../services/feedService", () => ({
  getReviewDetailRequest: vi.fn(),
  toggleLikeRequest: vi.fn(),
}));
vi.mock("../../services/commentsService", () => ({
  getCommentsRequest: vi.fn(),
  createCommentRequest: vi.fn(),
  deleteCommentRequest: vi.fn(),
  reactToCommentRequest: vi.fn(),
}));
const sesion = vi.hoisted(() => ({ actual: {} }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => sesion.actual }));
const toast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast }) }));

const comentario = (id, userName, extra) => ({
  id,
  userId: id,
  userName,
  content: `Comentario ${id}`,
  createdAt: "2026-12-01T00:00:00Z",
  parentCommentId: null,
  reactions: [],
  myReaction: null,
  ...extra,
});
const montar = () =>
  render(
    <MemoryRouter initialEntries={["/reviews/5"]}>
      <Routes>
        <Route path="/reviews/:id" element={<ReviewDetail />} />
        <Route path="/login" element={<p>ingreso</p>} />
      </Routes>
    </MemoryRouter>,
  );
const boton = (name) => screen.getByRole("button", { name });

describe("Reseña", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sesion.actual = { isAuthenticated: true, user: { userName: "dani" } };
    getReviewDetailRequest.mockResolvedValue({
      data: { userName: "sofi", canonicalTitle: "Monster", review: "Tremenda", score: 9, likesCount: 1 },
    });
    getCommentsRequest.mockResolvedValue({
      data: [comentario(1, "Dani"), comentario(2, "leo"), comentario(3, "ana", { parentCommentId: 2 })],
    });
    createCommentRequest.mockResolvedValue({});
    deleteCommentRequest.mockResolvedValue({});
    reactToCommentRequest.mockResolvedValue({});
  });

  it("solo lo propio se puede eliminar; lo ajeno tiene menú", async () => {
    montar();
    await screen.findByText("Comentario 3");
    expect(screen.getAllByRole("button", { name: "Más opciones" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Eliminar" })).toHaveLength(1);
    await userEvent.click(boton("Eliminar"));
    await userEvent.click(boton("Confirmar"));
    expect(deleteCommentRequest).toHaveBeenCalledWith("5", 1);
  });

  it("responder a una respuesta cuelga del original y si falla conserva el texto", async () => {
    createCommentRequest.mockRejectedValueOnce(new Error("Muy rápido"));
    montar();
    await screen.findByText("Comentario 3");
    await userEvent.click(screen.getAllByRole("button", { name: "Responder" }).at(-1));
    const campo = screen.getByRole("textbox", { name: "Tu respuesta" });
    await userEvent.type(campo, "Sí{Enter}");
    expect(toast).toHaveBeenCalledWith("Muy rápido", "error");
    expect(campo).toHaveValue("Sí");
    await userEvent.click(boton("Enviar"));
    expect(createCommentRequest).toHaveBeenLastCalledWith("5", "Sí", 2);
    expect(await screen.findByRole("textbox", { name: "Tu comentario" })).toBeInTheDocument();
  });

  it("reacciona a un comentario y revierte el me gusta si la API falla", async () => {
    toggleLikeRequest.mockRejectedValue(new Error("no"));
    montar();
    await screen.findByText("Comentario 3");
    await userEvent.click(screen.getAllByRole("button", { name: "Reaccionar" })[0]);
    await userEvent.click(boton("Fuego"));
    expect(reactToCommentRequest).toHaveBeenCalledWith("5", 1, "fire");
    expect(boton("Fuego: 1")).toHaveAttribute("aria-pressed", "true");

    const meGusta = screen.getAllByRole("button", { name: "Me gusta" })[0];
    await userEvent.click(meGusta);
    expect(meGusta).toHaveTextContent("1");
    expect(meGusta).toHaveAttribute("aria-pressed", "false");
  });

  it("sin sesión no hay caja de comentario y reaccionar manda a ingresar", async () => {
    sesion.actual = { isAuthenticated: false, user: null };
    montar();
    await screen.findByText("Comentario 3");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { name: "Me gusta" })[1]);
    expect(await screen.findByText("ingreso")).toBeInTheDocument();
    expect(reactToCommentRequest).not.toHaveBeenCalled();
  });

  it("una reseña inexistente lo dice sin ofrecer reintento", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getReviewDetailRequest.mockRejectedValue({ response: { status: 404 } });
    montar();
    expect(await screen.findByText("No se pudo cargar la reseña.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });
});
