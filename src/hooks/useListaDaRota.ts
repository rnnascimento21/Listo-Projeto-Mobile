import { useLocalSearchParams } from "expo-router";

import { useSessao } from "../context/SessaoContext";

// Custom Hook: pega a lista cujo id está na rota (ex: /lista/123).
// "perdida" indica que a lista não existe mais (ex: foi excluída),
// para a tela voltar às listas.
export function useListaDaRota() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listas, carregando } = useSessao();

  const lista = listas.find((l) => l.id === id);

  return { lista, perdida: !carregando && !lista };
}
