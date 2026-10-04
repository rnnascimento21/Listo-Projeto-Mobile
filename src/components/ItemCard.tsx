import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Item } from "../types";
import { formatarMoeda } from "../utils/moeda";
import { useTheme } from "../theme/ThemeContext";
import type { ThemeColors } from "../theme/colors";

type ItemCardProps = {
  item: Item;
  onToggle: (id: string) => void;
  onExcluir?: (id: string) => void;
};

export function ItemCard({ item, onToggle, onExcluir }: ItemCardProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  return (
    <View style={[styles.card, item.concluido && styles.cardConcluido]}>
      {item.foto ? (
        <Image source={{ uri: item.foto }} style={styles.foto} />
      ) : (
        <View style={[styles.foto, styles.fotoVazia]}>
          <Text style={styles.fotoVaziaIcone}>🛒</Text>
        </View>
      )}

      <View style={styles.informacoes}>
        <Text
          style={[styles.nome, item.concluido && styles.nomeConcluido]}
          numberOfLines={2}
        >
          {item.nome}
        </Text>

        <Text style={styles.valor} numberOfLines={1}>
          {formatarMoeda(item.valor)}
          {item.data && (
            <Text style={styles.data}>📅 {item.data}</Text>
          )}
        </Text>
      </View>

      <View style={styles.acoes}>
        <TouchableOpacity
          style={[styles.check, item.concluido && styles.checkAtivo]}
          onPress={() => onToggle(item.id)}
        >
          <Text style={[styles.checkText, item.concluido && styles.checkTextAtivo]}>
            {item.concluido ? "✓" : ""}
          </Text>
        </TouchableOpacity>

        {onExcluir && (
          <TouchableOpacity style={styles.excluir} onPress={() => onExcluir(item.id)}>
            <Text style={styles.excluirTexto}>🗑️</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surfaceElevated,
      padding: 14,
      marginBottom: 10,
      borderRadius: 16,
    },
    cardConcluido: { opacity: 0.55 },
    foto: { width: 52, height: 52, borderRadius: 12, marginRight: 14 },
    fotoVazia: {
      backgroundColor: colors.surface,
      justifyContent: "center",
      alignItems: "center",
    },
    fotoVaziaIcone: { fontSize: 22 },
    informacoes: { flex: 1 },
    nome: { fontSize: 15, fontWeight: "600", color: colors.text },
    nomeConcluido: { textDecorationLine: "line-through" },
    valor: { marginTop: 4, fontSize: 13, fontWeight: "600", color: colors.primary },
    acoes: { flexDirection: "row", alignItems: "center", gap: 10 },
    check: {
      width: 28,
      height: 28,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },
    checkAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
    checkText: { fontSize: 15, fontWeight: "bold", color: colors.onPrimary },
    checkTextAtivo: { color: colors.onPrimary },
    excluir: { padding: 4 },
    excluirTexto: { fontSize: 15, opacity: 0.6 },
    data: { marginTop: 3, fontSize: 11, color: colors.textSecondary },
  });
}