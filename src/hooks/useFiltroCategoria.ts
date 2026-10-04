import { useState } from "react";

import type { Lista } from "../types";
import type { IconeCategoria } from "../utils/categorias";

// Custom Hook: filtra as pastas pela categoria (ícone) selecionada.
export function useFiltroCategoria(listas: Lista[]) {
  const [categoriaSelecionada, setCategoriaSelecionada] =
    useState<IconeCategoria | null>(null);

  const categoriasDisponiveis = Array.from(new Set(listas.map((lista) => lista.icone)));

  // Se a última pasta da categoria for excluída, volta a mostrar todas.
  const categoriaAtiva =
    categoriaSelecionada && categoriasDisponiveis.includes(categoriaSelecionada)
      ? categoriaSelecionada
      : null;

  const listasFiltradas = categoriaAtiva
    ? listas.filter((lista) => lista.icone === categoriaAtiva)
    : listas;

  return {
    categoriasDisponiveis,
    categoriaSelecionada: categoriaAtiva,
    setCategoriaSelecionada,
    listasFiltradas,
  };
}
