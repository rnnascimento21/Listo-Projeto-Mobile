import { StyleSheet, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";

/**
 * Botão flutuante (ícone de lua/sol) que alterna entre tema claro e escuro.
 * Usado nas telas de Login e Cadastro (na HomeScreen o mesmo controle
 * mora dentro da tela de Configurações, acessível pelo menu lateral).
 *
 * Como ele é posicionado de forma absoluta (flutua por cima do resto da
 * tela), não basta confiar no <SafeAreaView> ao redor: um elemento
 * absoluto ignora o espaçamento que o SafeAreaView reserva para a
 * barra de status. Por isso a folga do topo é somada aqui mesmo, lendo
 * a altura real da área "não segura" do aparelho (notch, barra de
 * status) com useSafeAreaInsets — funciona em qualquer celular Android
 * ou iPhone, com ou sem notch.
 */
export function ThemeToggleButton() {
  const { tema, colors, alternarTema } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = criarStyles(colors);

  return (
    <TouchableOpacity
      style={[styles.botao, { top: insets.top + 12 }]}
      onPress={alternarTema}
      accessibilityLabel={
        tema === "claro" ? "Ativar tema escuro" : "Ativar tema claro"
      }
    >
      <Ionicons
        name={tema === "claro" ? "moon-outline" : "sunny-outline"}
        size={20}
        color={colors.primary}
      />
    </TouchableOpacity>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    botao: {
      position: "absolute",
      right: 20,
      zIndex: 1,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },
  });
}
