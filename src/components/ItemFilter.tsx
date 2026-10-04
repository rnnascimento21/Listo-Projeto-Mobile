import { Pressable, StyleSheet, Text, View } from "react-native";

import type { FiltroStatus } from "../hooks/useItens";
import { useTheme } from "../theme/ThemeContext";
import type { ThemeColors } from "../theme/colors";

type ItemFilterProps = {
  filtroAtual: FiltroStatus;
  onSelecionarFiltro: (filtro: FiltroStatus) => void;
};

export function ItemFilter({ filtroAtual, onSelecionarFiltro }: ItemFilterProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  return (
    <View style={styles.container}>
      {/* Todos */}
      <Pressable
        style={[styles.button, filtroAtual === "todos" && styles.activeButton]}
        onPress={() => onSelecionarFiltro("todos")}
      >
        <Text style={styles.buttonText}>Todos</Text>
      </Pressable>

      {/* Pendentes */}
      <Pressable
        style={[styles.button, filtroAtual === "pendentes" && styles.activeButton]}
        onPress={() => onSelecionarFiltro("pendentes")}
      >
        <Text style={styles.buttonText}>Pendentes</Text>
      </Pressable>

      {/* Concluídos */}
      <Pressable
        style={[styles.button, filtroAtual === "concluidos" && styles.activeButton]}
        onPress={() => onSelecionarFiltro("concluidos")}
      >
        <Text style={styles.buttonText}>Concluídos</Text>
      </Pressable>
    </View>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 16,
    },
    button: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    activeButton: {
      backgroundColor: colors.primary + "22",
      borderColor: colors.primary,
    },
    buttonText: { fontSize: 13, fontWeight: "600", color: colors.text },
  });
}
