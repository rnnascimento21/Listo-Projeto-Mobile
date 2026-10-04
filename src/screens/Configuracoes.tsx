import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../theme/ThemeContext";
import type { ThemeColors } from "../theme/colors";

type ConfiguracoesProps = {
  onVoltar: () => void;
};

/**
 * Tela de configurações. Por enquanto só tem a opção de tema
 * claro/escuro, que antes vivia como um botão solto na HomeScreen.
 */
export default function Configuracoes({ onVoltar }: ConfiguracoesProps) {
  const { tema, colors, alternarTema, degradeAtivo, alternarDegrade } =
    useTheme();
  const styles = criarStyles(colors);

  return (
    <SafeAreaView style={styles.area}>
      <View style={styles.cabecalho}>
        <TouchableOpacity onPress={onVoltar} accessibilityLabel="Voltar">
          <Text style={styles.voltarTexto}>{"‹ Voltar"}</Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>Configurações</Text>
      </View>

      <View style={styles.conteudo}>
        <View style={styles.linha}>
          <View style={styles.linhaTexto}>
            <Text style={styles.linhaLabel}>Tema escuro</Text>
            <Text style={styles.linhaDescricao}>
              {tema === "escuro" ? "Ativado" : "Desativado"}
            </Text>
          </View>

          <Switch
            value={tema === "escuro"}
            onValueChange={alternarTema}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.onPrimary}
          />
        </View>

        <View style={styles.linha}>
          <View style={styles.linhaTexto}>
            <Text style={styles.linhaLabel}>Degradê nas pastas</Text>
            <Text style={styles.linhaDescricao}>
              {degradeAtivo
                ? "Fundo roxo em degradê na tela de pastas"
                : "Fundo liso na tela de pastas"}
            </Text>
          </View>

          <Switch
            value={degradeAtivo}
            onValueChange={alternarDegrade}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.onPrimary}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    area: {
      flex: 1,
      backgroundColor: colors.background,
    },

    cabecalho: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 16,
      gap: 16,
    },

    voltarTexto: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.primary,
    },

    titulo: {
      fontSize: 20,
      fontWeight: "800",
      color: colors.text,
    },

    conteudo: {
      paddingHorizontal: 20,
      gap: 12,
    },

    linha: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 18,
    },

    linhaTexto: {
      flex: 1,
      marginRight: 12,
    },

    linhaLabel: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.text,
    },

    linhaDescricao: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
  });
}
