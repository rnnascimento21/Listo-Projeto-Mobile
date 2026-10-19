import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";

import { Item } from "../types";
import { formatarMoeda } from "../utils/moeda";
import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";

type ItemCardProps = {
  item: Item;
  onToggle: (id: string) => void;
  onExcluir?: (id: string) => void;
  onEditar?: (item: Item) => void;
};

const COR_EXCLUIR = "#DC2626";

/**
 * Card de um item da lista.
 * - Tocar no nome abre a edição.
 * - Arrastar para a direita revela "Concluir"; para a esquerda, "Excluir".
 * - Mostra quem adicionou o item e, se concluído, quem concluiu.
 */
export function ItemCard({ item, onToggle, onExcluir, onEditar }: ItemCardProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  function acao(metodos: SwipeableMethods, executar: () => void) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    metodos.close();
    executar();
  }

  return (
    <ReanimatedSwipeable
      containerStyle={styles.swipe}
      friction={2}
      overshootLeft={false}
      overshootRight={false}
      renderLeftActions={(_progresso, _translacao, metodos) => (
        <TouchableOpacity
          style={[styles.acaoSwipe, { backgroundColor: colors.primary }]}
          onPress={() => acao(metodos, () => onToggle(item.id))}
        >
          <Ionicons
            name={item.concluido ? "arrow-undo" : "checkmark-done"}
            size={22}
            color={colors.onPrimary}
          />
          <Text style={styles.acaoSwipeTexto}>
            {item.concluido ? "Desmarcar" : "Concluir"}
          </Text>
        </TouchableOpacity>
      )}
      renderRightActions={
        onExcluir
          ? (_progresso, _translacao, metodos) => (
              <TouchableOpacity
                style={[styles.acaoSwipe, { backgroundColor: COR_EXCLUIR }]}
                onPress={() => acao(metodos, () => onExcluir(item.id))}
              >
                <Ionicons name="trash" size={22} color="#FFFFFF" />
                <Text style={styles.acaoSwipeTexto}>Excluir</Text>
              </TouchableOpacity>
            )
          : undefined
      }
    >
      <View style={[styles.card, item.concluido && styles.cardConcluido]}>
        {item.foto ? (
          <Image source={{ uri: item.foto }} style={styles.foto} />
        ) : (
          <View style={[styles.foto, styles.fotoVazia]}>
            <Ionicons name="cart-outline" size={24} color={colors.primary} />
          </View>
        )}

        <TouchableOpacity
          style={styles.informacoes}
          onPress={onEditar ? () => onEditar(item) : undefined}
          disabled={!onEditar}
          activeOpacity={0.6}
          accessibilityLabel={`Editar ${item.nome}`}
        >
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

          {(item.criadoPor || (item.concluido && item.concluidoPor)) && (
            <View style={styles.etiquetas}>
              {item.criadoPor && (
                <View style={styles.etiqueta}>
                  <Ionicons name="person-outline" size={10} color={colors.primary} />
                  <Text style={styles.etiquetaTexto}>{primeiroNome(item.criadoPor)}</Text>
                </View>
              )}
              {item.concluido && item.concluidoPor && (
                <View style={[styles.etiqueta, styles.etiquetaConcluido]}>
                  <Ionicons name="checkmark" size={10} color={colors.success} />
                  <Text style={[styles.etiquetaTexto, { color: colors.success }]}>
                    {primeiroNome(item.concluidoPor)}
                  </Text>
                </View>
              )}
            </View>
          )}
        </TouchableOpacity>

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
    </ReanimatedSwipeable>
  );
}

function primeiroNome(nome: string) {
  return nome.split(" ")[0];
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    swipe: { marginBottom: 10, borderRadius: 16 },
    card: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surfaceElevated,
      padding: 14,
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
    etiquetas: { flexDirection: "row", gap: 6, marginTop: 6 },
    etiqueta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 8,
      backgroundColor: colors.primary + "1A",
    },
    etiquetaConcluido: { backgroundColor: colors.success + "1F" },
    etiquetaTexto: { fontSize: 11, fontWeight: "700", color: colors.primary },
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
    acaoSwipe: {
      width: 92,
      justifyContent: "center",
      alignItems: "center",
      gap: 4,
      borderRadius: 16,
    },
    acaoSwipeTexto: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  });
}
