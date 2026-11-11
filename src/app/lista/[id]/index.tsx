import { Redirect, router, type ErrorBoundaryProps } from "expo-router";
import { ScrollView, Text, TouchableOpacity } from "react-native";

import ItensDaLista from "../../../screens/ItensDaLista";
import { useSessao } from "../../../context/SessaoContext";
import { useListaDaRota } from "../../../hooks/useListaDaRota";

export default function ItensDaListaRoute() {
  const {
    usuario,
    itens,
    adicionarItem,
    editarItem,
    alternarConcluido,
    excluirItem,
  } = useSessao();
  const { lista, perdida } = useListaDaRota();

  if (perdida) {
    console.warn("[Pasta] pasta não encontrada, voltando para as pastas");
    return <Redirect href="/listas" />;
  }
  if (!lista || !usuario) return null;

  return (
    <ItensDaLista
      lista={lista}
      itens={itens}
      usuarioId={usuario.id}
      onVoltar={() => router.back()}
      onCompartilhar={() => router.push(`/lista/${lista.id}/compartilhar`)}
      onAdicionarItem={(campos) => adicionarItem(lista.id, campos)}
      onEditarItem={editarItem}
      onAlternarConcluido={alternarConcluido}
      onExcluirItem={excluirItem}
    />
  );
}

// Se a tela da pasta der erro ao abrir, mostra a mensagem em vez de só piscar.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  console.error("[Pasta] erro ao abrir a pasta:", error);

  return (
    <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 60, gap: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: "700" }}>Erro ao abrir a pasta</Text>
      <Text selectable>{error.message}</Text>
      <Text selectable style={{ fontSize: 11, color: "#6B7280" }}>{error.stack}</Text>
      <TouchableOpacity onPress={retry}>
        <Text style={{ color: "#6D28D9", fontWeight: "700" }}>Tentar de novo</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.replace("/listas")}>
        <Text style={{ color: "#6D28D9", fontWeight: "700" }}>Voltar para as pastas</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
