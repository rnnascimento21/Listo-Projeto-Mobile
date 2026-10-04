import { StyleSheet, Text, TextInput, View } from "react-native";

import { useTheme } from "../theme/ThemeContext";
import type { ThemeColors } from "../theme/colors";

type SearchBarProps = {
  texto: string;
  onChangeTexto: (novoTexto: string) => void;
};

export function SearchBar({ texto, onChangeTexto }: SearchBarProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  return (
    <View style={styles.container}>
      <Text style={styles.icone}>🔍</Text>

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
    icone: { fontSize: 15 },
    input: { flex: 1, fontSize: 15, color: colors.text, padding: 0 },
  });
}
