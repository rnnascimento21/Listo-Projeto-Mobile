import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

import { useTheme } from "../theme/ThemeContext";

type BotaoVoltarProps = {
  onPress: () => void;
};

/**
 * Botão "‹ Voltar" usado no cabeçalho das telas internas
 * (Perfil, Configurações, Compartilhar lista e Participantes).
 * A seta é um ícone vetorial, então fica igual em qualquer celular
 * e acompanha a cor do tema.
 */
export function BotaoVoltar({ onPress }: BotaoVoltarProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={styles.botao}
      onPress={onPress}
      accessibilityLabel="Voltar"
    >
      <Ionicons name="chevron-back" size={20} color={colors.primary} />
      <Text style={[styles.texto, { color: colors.primary }]}>Voltar</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  botao: {
    flexDirection: "row",
    alignItems: "center",
  },
  texto: {
    fontSize: 15,
    fontWeight: "600",
  },
});
