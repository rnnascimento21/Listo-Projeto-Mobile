import { Stack } from "expo-router";

// Pilha das telas de uma pasta (itens → compartilhar → participantes),
// para o "Voltar" de cada uma retornar à tela anterior.
export default function ListaLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
