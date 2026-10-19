import { useState } from "react";

import { Item } from "../types";

export type FiltroStatus = "todos" | "pendentes" | "concluidos";

// Custom Hook: concentra a lógica de busca e filtro por status
// dos itens de uma lista.
export function useItens(itens: Item[], listaId: string) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroStatus>("todos");

  // Todos os itens da lista aberta (usado no total e no contador)
  const itensDaLista = itens.filter((item) => item.listaId === listaId);

  // Aplica a busca pelo nome e o filtro por status
  const itensFiltrados = itensDaLista.filter((item) => {
    const correspondeBusca = item.nome
      .toLowerCase()
      .includes(busca.toLowerCase());

    const correspondeFiltro =
      filtro === "todos" ||
      (filtro === "pendentes" && !item.concluido) ||
      (filtro === "concluidos" && item.concluido);

    return correspondeBusca && correspondeFiltro;
  });

  return {
    busca,
    setBusca,
    filtro,
    setFiltro,
    itensDaLista,
    itensFiltrados,
  };
}
