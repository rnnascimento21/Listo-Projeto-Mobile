import { useState } from "react";

import type { Lista } from "../types";

// Custom Hook: filtra as pastas pela categoria (emoji) selecionada.
export function useFiltroCategoria(listas: Lista[]) {
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string | null>(null);

  const categoriasDisponiveis = Array.from(new Set(listas.map((lista) => lista.emoji)));

  // Se a última pasta da categoria for excluída, volta a mostrar todas.
  const categoriaAtiva =
    categoriaSelecionada && categoriasDisponiveis.includes(categoriaSelecionada)
      ? categoriaSelecionada
      : null;

  const listasFiltradas = categoriaAtiva
    ? listas.filter((lista) => lista.emoji === categoriaAtiva)
    : listas;

  return {
    categoriasDisponiveis,
    categoriaSelecionada: categoriaAtiva,
    setCategoriaSelecionada,
    listasFiltradas,
  };
}
