import AsyncStorage from "@react-native-async-storage/async-storage";
import { Item, Lista } from "../types";
import { iconeDaPastaSalva } from "../utils/categorias";

function chaveListas(usuarioId: number) {
  return `@listo:usuario:${usuarioId}:listas`;
}

function chaveItens(usuarioId: number) {
  return `@listo:usuario:${usuarioId}:itens`;
}

export async function salvarListas(usuarioId: number, listas: Lista[]) {
  try {
    await AsyncStorage.setItem(chaveListas(usuarioId), JSON.stringify(listas));
  } catch (erro) {
    console.error("Erro ao salvar listas:", erro);
  }
}

export async function salvarItens(usuarioId: number, itens: Item[]) {
  try {
    await AsyncStorage.setItem(chaveItens(usuarioId), JSON.stringify(itens));
  } catch (erro) {
    console.error("Erro ao salvar itens:", erro);
  }
}

export async function carregarListas(usuarioId: number): Promise<Lista[]> {
  try {
    const salvo = await AsyncStorage.getItem(chaveListas(usuarioId));
    if (!salvo) return [];

    // Pastas salvas antes da troca de emojis por ícones têm "emoji" em vez
    // de "icone"; converte para o formato atual (e o app salva de novo já convertido).
    const listas: (Lista & { emoji?: string })[] = JSON.parse(salvo);
    return listas.map(({ emoji, ...lista }) => ({
      ...lista,
      icone: iconeDaPastaSalva({ icone: lista.icone, emoji }),
    }));
  } catch (erro) {
    console.error("Erro ao carregar listas:", erro);
    return [];
  }
}

export async function carregarItens(usuarioId: number): Promise<Item[]> {
  try {
    const salvo = await AsyncStorage.getItem(chaveItens(usuarioId));
    return salvo ? JSON.parse(salvo) : [];
  } catch (erro) {
    console.error("Erro ao carregar itens:", erro);
    return [];
  }
}