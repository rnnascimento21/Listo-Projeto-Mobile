import type { Ionicons } from "@expo/vector-icons";

/**
 * Categorias das pastas. Cada uma tem um ícone vetorial (Ionicons),
 * um nome mostrado nos filtros e o emoji que era usado antes da troca
 * para ícones — usado só para converter as pastas que já estavam salvas.
 */
export const CATEGORIAS = [
  { icone: "folder", nome: "Geral", emojiAntigo: "📁" },
  { icone: "airplane", nome: "Viagem", emojiAntigo: "✈️" },
  { icone: "cart", nome: "Compras", emojiAntigo: "🛒" },
  { icone: "home", nome: "Casa", emojiAntigo: "🏠" },
  { icone: "briefcase", nome: "Trabalho", emojiAntigo: "💼" },
  { icone: "sparkles", nome: "Festa", emojiAntigo: "🎉" },
  { icone: "book", nome: "Estudos", emojiAntigo: "📚" },
  { icone: "fast-food", nome: "Comida", emojiAntigo: "🍔" },
  { icone: "gift", nome: "Presentes", emojiAntigo: "🎁" },
  { icone: "medkit", nome: "Saúde", emojiAntigo: "💊" },
] as const satisfies readonly {
  icone: keyof typeof Ionicons.glyphMap;
  nome: string;
  emojiAntigo: string;
}[];

export type IconeCategoria = (typeof CATEGORIAS)[number]["icone"];

export const ICONE_PADRAO: IconeCategoria = "folder";

// Nome da categoria a partir do ícone: "airplane" -> "Viagem"
export function nomeDaCategoria(icone: IconeCategoria): string {
  return CATEGORIAS.find((c) => c.icone === icone)?.nome ?? "Geral";
}

/**
 * Converte uma pasta salva para o formato atual.
 * Pastas antigas tinham `emoji` (ex: "✈️"); agora têm `icone` (ex: "airplane").
 * Se o emoji não for reconhecido, a pasta recebe o ícone padrão.
 */
export function iconeDaPastaSalva(pasta: { icone?: string; emoji?: string }): IconeCategoria {
  const porIcone = CATEGORIAS.find((c) => c.icone === pasta.icone);
  if (porIcone) return porIcone.icone;

  const porEmoji = CATEGORIAS.find((c) => c.emojiAntigo === pasta.emoji);
  return porEmoji?.icone ?? ICONE_PADRAO;
}
