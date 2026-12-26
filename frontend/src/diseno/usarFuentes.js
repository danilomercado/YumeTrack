import { useState } from "react";

// Primera imagen de la lista que no haya fallado (Kitsu a veces da enlaces que
// vencen). Devuelve [src, avisarQueFalló].
export default function useFuentes(fuentes) {
  const [rotas, setRotas] = useState([]);
  const src = fuentes.find((url) => url && !rotas.includes(url)) ?? null;
  const fallar = () => setRotas((previas) => [...previas, src]);
  return [src, fallar];
}
