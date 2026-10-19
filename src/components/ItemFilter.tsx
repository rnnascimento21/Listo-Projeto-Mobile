import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { FiltroStatus } from "../hooks/useItens";
import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";

type ItemFilterProps = {
  filtroAtual: FiltroStatus;
  onSelecionarFiltro: (filtro: FiltroStatus) => void;
};

// Botões do filtro: valor do filtro, texto exibido e ícone
const OPCOES: { valor: FiltroStatus; rotulo: string; icone: keyof typeof Ionicons.glyphMap }[] = [
  { valor: "todos", rotulo: "Todos", icone: "list-outline" },
  { valor: "pendentes", rotulo: "Pendentes", icone: "ellipse-outline" },
  { valor: "concluidos", rotulo: "Concluídos", icone: "checkmark-circle-outline" },
];

/**
 * Filtro dos itens por status (Aula 6 - Interação 2): Todos, Pendentes
 * ou Concluídos.
 *
 * Cada opção é um <Pressable>. O botão do filtro atual recebe o estilo
 * `activeButton` (estilo condicional). Ao tocar, chama
 * `onSelecionarFiltro`, e quem guarda o filtro escolhido é o hook useItens.
 */
export function ItemFilter({ filtroAtual, onSelecionarFiltro }: ItemFilterProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  return (
    <View style={styles.container}>
      {OPCOES.map((opcao) => {
        const ativo = filtroAtual === opcao.valor;

        return (
          <Pressable
            key={opcao.valor}
            style={[styles.button, ativo && styles.activeButton]}
            onPress={() => onSelecionarFiltro(opcao.valor)}
          >
            <Ionicons
              name={opcao.icone}
              size={15}
              color={ativo ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.buttonText}>{opcao.rotulo}</Text>
          </Pressable>
        );
      })}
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
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 4,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    activeButton: {
      backgroundColor: colors.primary + "22",
      borderColor: colors.primary,
    },
    buttonText: { fontSize: 13, fontWeight: "600", color: colors.text },
  });
}
