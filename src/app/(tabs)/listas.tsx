import { router } from "expo-router";

import Listas from "../../screens/listas";
import { useSessao } from "../../context/SessaoContext";

export default function ListasRoute() {
  const {
    usuario,
    listas,
    itens,
    criarLista,
    renomearLista,
    excluirLista,
    entrarComCodigo,
  } = useSessao();

  // O _layout.tsx do grupo (tabs) já redireciona quem não está logado.
  if (!usuario) return null;

  return (
    <Listas
      usuario={usuario}
      listas={listas}
      itens={itens}
      onCriarLista={criarLista}
      onRenomearLista={renomearLista}
      onEntrarComCodigo={async (codigo) => {
        // Já abre a pasta em que acabou de entrar.
        const lista = await entrarComCodigo(codigo);
        router.push(`/lista/${lista.id}`);
      }}
      onAbrirLista={(id) => router.push(`/lista/${id}`)}
      onExcluirLista={excluirLista}
      onCompartilhar={(id) => router.push(`/lista/${id}/compartilhar`)}
    />
  );
}
