import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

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
          <Ionicons name="cart-outline" size={24} color={colors.primary} />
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
            <Text style={styles.data}>
              {"   "}
              <Ionicons name="calendar-outline" size={11} color={colors.textSecondary} />{" "}
              {item.data}
            </Text>
          )}
        </Text>
      </View>

      <View style={styles.acoes}>
        <TouchableOpacity
          style={[styles.check, item.concluido && styles.checkAtivo]}
          onPress={() => onToggle(item.id)}
          accessibilityLabel={item.concluido ? "Desmarcar item" : "Marcar como concluído"}
        >
          {item.concluido && (
            <Ionicons name="checkmark" size={17} color={colors.onPrimary} />
          )}
        </TouchableOpacity>

        {onExcluir && (
          <TouchableOpacity
            style={styles.excluir}
            onPress={() => onExcluir(item.id)}
            accessibilityLabel="Excluir item"
          >
            <Ionicons name="trash-outline" size={18} color={colors.textSecondary} />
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
    excluir: { padding: 4 },
    data: { marginTop: 3, fontSize: 11, color: colors.textSecondary },
  });
}