import type { ReactNode } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";

import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";
import type { Item } from "../types";

type ConfiguracoesProps = {
  itens: Item[];
  onLimparConcluidos: () => void;
};

type IconeNome = keyof typeof Ionicons.glyphMap;

/**
 * Tela de configurações, dividida em seções:
 * - Aparência: tema claro/escuro e degradê da tela de pastas;
 * - Dados: limpar os itens já concluídos de todas as pastas;
 * - Sobre: nome e versão do app.
 */
export default function Configuracoes({ itens, onLimparConcluidos }: ConfiguracoesProps) {
  const { tema, colors, alternarTema, degradeAtivo, alternarDegrade } =
    useTheme();
  const styles = criarStyles(colors);

  const concluidos = itens.filter((item) => item.concluido).length;
  const versao = Constants.expoConfig?.version ?? "1.0.0";

  function limparConcluidos() {
    if (concluidos === 0) {
      Alert.alert("Nada para limpar", "Você não tem itens concluídos.");
      return;
    }

    Alert.alert(
      "Limpar concluídos",
      `Remover ${concluidos} ${concluidos === 1 ? "item concluído" : "itens concluídos"} de todas as pastas?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Limpar",
          style: "destructive",
          onPress: onLimparConcluidos,
        },
      ]
    );
  }

  // Linha de uma seção: ícone colorido, título/descrição e um controle à direita.
  function Linha({
    icone,
    titulo,
    descricao,
    direita,
    ultima = false,
  }: {
    icone: IconeNome;
    titulo: string;
    descricao?: string;
    direita?: ReactNode;
    ultima?: boolean;
  }) {
    return (
      <View style={[styles.linha, !ultima && styles.linhaSeparada]}>
        <View style={styles.linhaIcone}>
          <Ionicons name={icone} size={18} color={colors.primary} />
        </View>
        <View style={styles.linhaTexto}>
          <Text style={styles.linhaLabel}>{titulo}</Text>
          {descricao && <Text style={styles.linhaDescricao}>{descricao}</Text>}
        </View>
        {direita}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.area} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.conteudo} showsVerticalScrollIndicator={false}>
        <Text style={styles.titulo}>Configurações</Text>

        <Text style={styles.secaoTitulo}>Aparência</Text>
        <View style={styles.secao}>
          <Linha
            icone={tema === "escuro" ? "moon" : "sunny"}
            titulo="Tema escuro"
            descricao={tema === "escuro" ? "Ativado" : "Desativado"}
            direita={
              <Switch
                value={tema === "escuro"}
                onValueChange={alternarTema}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.onPrimary}
              />
            }
          />
          <Linha
            icone="color-palette-outline"
            titulo="Degradê nas pastas"
            descricao={degradeAtivo ? "Fundo roxo em degradê" : "Fundo liso"}
            ultima
            direita={
              <Switch
                value={degradeAtivo}
                onValueChange={alternarDegrade}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.onPrimary}
              />
            }
          />
        </View>

        <Text style={styles.secaoTitulo}>Dados</Text>
        <TouchableOpacity style={styles.secao} onPress={limparConcluidos} activeOpacity={0.7}>
          <Linha
            icone="trash-outline"
            titulo="Limpar itens concluídos"
            descricao={
              concluidos === 0
                ? "Nenhum item concluído"
                : `${concluidos} ${concluidos === 1 ? "item concluído" : "itens concluídos"}`
            }
            ultima
            direita={<Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />}
          />
        </TouchableOpacity>

        <Text style={styles.secaoTitulo}>Sobre</Text>
        <View style={styles.secao}>
          <Linha
            icone="information-circle-outline"
            titulo="Listô"
            descricao="Listas colaborativas para o dia a dia"
          />
          <Linha
            icone="code-slash-outline"
            titulo="Versão"
            ultima
            direita={<Text style={styles.linhaValor}>{versao}</Text>}
          />
        </View>

        <Text style={styles.rodape}>Feito pelo Grupo 05 — UNISUAM</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    area: {
      flex: 1,
      backgroundColor: colors.background,
    },

    conteudo: {
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 24,
    },

    titulo: {
      fontSize: 26,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 8,
    },

    secaoTitulo: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginTop: 20,
      marginBottom: 8,
      marginLeft: 4,
    },

    secao: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      paddingHorizontal: 16,
    },

    linha: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      gap: 12,
    },

    linhaSeparada: {
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    linhaIcone: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: colors.primary + "1A",
      justifyContent: "center",
      alignItems: "center",
    },

    linhaTexto: {
      flex: 1,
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

    linhaValor: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.textSecondary,
    },

    rodape: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: 28,
    },
  });
}
