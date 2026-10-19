import { Redirect, router } from "expo-router";

import ItensDaLista from "../../../../screens/ItensDaLista";
import { useSessao } from "../../../../context/SessaoContext";
import { useListaDaRota } from "../../../../hooks/useListaDaRota";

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

  if (perdida) return <Redirect href="/listas" />;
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
