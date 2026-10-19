import AsyncStorage from "@react-native-async-storage/async-storage";
import { Item, Lista, Sessao } from "../types";
import { iconeDaPastaSalva } from "../utils/categorias";

// ---------------------------------------------------------------------------
// Sessão (lembrar o login)
// ---------------------------------------------------------------------------

const CHAVE_SESSAO = "@listo:sessao";

export async function salvarSessao(sessao: Sessao) {
  try {
    await AsyncStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  } catch (erro) {
    console.error("Erro ao salvar sessão:", erro);
  }
}

export async function carregarSessao(): Promise<Sessao | null> {
  try {
    const salvo = await AsyncStorage.getItem(CHAVE_SESSAO);
    return salvo ? JSON.parse(salvo) : null;
  } catch (erro) {
    console.error("Erro ao carregar sessão:", erro);
    return null;
  }
}

export async function apagarSessao() {
  try {
    await AsyncStorage.removeItem(CHAVE_SESSAO);
  } catch (erro) {
    console.error("Erro ao apagar sessão:", erro);
  }
}

// ---------------------------------------------------------------------------
// Dados antigos
// Antes as pastas e itens ficavam só no celular. Agora ficam no servidor;
// estas funções leem o que sobrou no celular para enviar ao servidor uma vez.
// ---------------------------------------------------------------------------

function chaveListas(usuarioId: number) {
  return `@listo:usuario:${usuarioId}:listas`;
}

function chaveItens(usuarioId: number) {
  return `@listo:usuario:${usuarioId}:itens`;
}

type ListaAntiga = Pick<Lista, "id" | "nome" | "icone">;

export async function carregarDadosLocais(
  usuarioId: number
): Promise<{ listas: ListaAntiga[]; itens: Item[] }> {
  try {
    const [listasSalvas, itensSalvos] = await Promise.all([
      AsyncStorage.getItem(chaveListas(usuarioId)),
      AsyncStorage.getItem(chaveItens(usuarioId)),
    ]);

    // Pastas salvas antes da troca de emojis por ícones têm "emoji" em vez
    // de "icone"; converte para o formato atual.
    const listas: (ListaAntiga & { emoji?: string })[] = listasSalvas
      ? JSON.parse(listasSalvas)
      : [];

    return {
      listas: listas.map(({ emoji, ...lista }) => ({
        ...lista,
        icone: iconeDaPastaSalva({ icone: lista.icone, emoji }),
      })),
      itens: itensSalvos ? JSON.parse(itensSalvos) : [],
    };
  } catch (erro) {
    console.error("Erro ao carregar dados locais:", erro);
    return { listas: [], itens: [] };
  }
}

export async function apagarDadosLocais(usuarioId: number) {
  try {
    await AsyncStorage.multiRemove([chaveListas(usuarioId), chaveItens(usuarioId)]);
  } catch (erro) {
    console.error("Erro ao apagar dados locais:", erro);
  }
}
