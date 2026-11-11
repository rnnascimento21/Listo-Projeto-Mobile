import { Redirect, Stack } from "expo-router";

import { useSessao } from "../../context/SessaoContext";

// Pilha das telas de uma pasta (itens → compartilhar → participantes),
// para o "Voltar" de cada uma retornar à tela anterior.
//
// Fica fora do grupo (tabs) e abre por cima das abas: no expo-router 58
// (SDK 58) uma aba escondida com `href: null` redireciona para a aba inicial
// assim que recebe foco, então a pasta "piscava" e voltava para as pastas.
export default function ListaLayout() {
  const { usuario, restaurando } = useSessao();

  // Espera ler o login salvo antes de decidir (ex: abrindo um link direto).
  if (restaurando) return null;
  if (!usuario) return <Redirect href="/login" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
