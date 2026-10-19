import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";

type SearchBarProps = {
  texto: string;
  onChangeTexto: (novoTexto: string) => void;
};

/**
 * Barra de busca dos itens de uma lista (Aula 6 - Interação 1).
 *
 * É um "componente controlado": não guarda o texto sozinho. Recebe o
 * valor atual por props (`texto`) e avisa a tela a cada letra digitada
 * (`onChangeTexto`). Quem guarda o estado da busca é o hook useItens,
 * usado pela tela ItensDaLista.
 */
export function SearchBar({ texto, onChangeTexto }: SearchBarProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  return (
    <View style={styles.container}>
      <Ionicons name="search-outline" size={18} color={colors.textSecondary} />

      <TextInput
        style={styles.input}
        placeholder="Buscar itens..."
        placeholderTextColor={colors.textSecondary}
        selectionColor={colors.primary}
        value={texto}
        onChangeText={onChangeTexto}
      />
    </View>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      height: 48,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      paddingHorizontal: 14,
      marginBottom: 10,
      gap: 8,
    },
    input: { flex: 1, fontSize: 15, color: colors.text, padding: 0 },
  });
}
