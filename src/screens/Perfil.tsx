import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";
import type { Item, Lista, Usuario } from "../types";

type PerfilProps = {
  usuario: Usuario;
  listas: Lista[];
  itens: Item[];
  onSair: () => void;
};

// Iniciais do nome para o avatar (ex: "Rodrigo Lima" → "RL").
function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/);
  const primeira = partes[0]?.charAt(0) ?? "";
  const ultima = partes.length > 1 ? partes[partes.length - 1].charAt(0) : "";
  return (primeira + ultima).toUpperCase();
}

/**
 * Tela de perfil: mostra os dados do usuário que fez login (nome e
 * e-mail vêm da resposta de POST /auth/login, guardados no SessaoContext)
 * e um resumo das pastas e itens dele.
 */
export default function Perfil({ usuario, listas, itens, onSair }: PerfilProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  const concluidos = itens.filter((item) => item.concluido).length;
  const progresso = itens.length > 0 ? Math.round((concluidos / itens.length) * 100) : 0;

  // Pasta com mais itens, para o destaque "Pasta mais cheia".
  const pastaMaisCheia = listas
    .map((lista) => ({
      lista,
      total: itens.filter((item) => item.listaId === lista.id).length,
    }))
    .sort((a, b) => b.total - a.total)[0];

  const estatisticas = [
    { rotulo: "Pastas", valor: listas.length, icone: "folder-outline" as const },
    { rotulo: "Itens", valor: itens.length, icone: "list-outline" as const },
    { rotulo: "Concluídos", valor: concluidos, icone: "checkmark-done-outline" as const },
  ];

  return (
    <SafeAreaView style={styles.area} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.conteudo} showsVerticalScrollIndicator={false}>
        <Text style={styles.titulo}>Perfil</Text>

        <Animated.View entering={FadeInDown.duration(500)}>
          <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cartao}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>{iniciais(usuario.nome)}</Text>
            </View>
            <Text style={styles.nome}>{usuario.nome}</Text>
            <View style={styles.emailLinha}>
              <Ionicons name="mail-outline" size={14} color={colors.onPrimary} />
              <Text style={styles.email}>{usuario.email}</Text>
            </View>
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(100).duration(500)} style={styles.estatisticas}>
          {estatisticas.map((estatistica) => (
            <View key={estatistica.rotulo} style={styles.estatistica}>
              <Ionicons name={estatistica.icone} size={20} color={colors.primary} />
              <Text style={styles.estatisticaValor}>{estatistica.valor}</Text>
              <Text style={styles.estatisticaRotulo}>{estatistica.rotulo}</Text>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200).duration(500)} style={styles.card}>
          <View style={styles.progressoCabecalho}>
            <Text style={styles.cardTitulo}>Progresso geral</Text>
            <Text style={styles.progressoValor}>{progresso}%</Text>
          </View>
          <View style={styles.barraFundo}>
            <View style={[styles.barra, { width: `${progresso}%` }]} />
          </View>
          <Text style={styles.cardTexto}>
            {itens.length === 0
              ? "Adicione itens nas suas pastas para acompanhar o progresso."
              : `${concluidos} de ${itens.length} itens marcados como concluídos.`}
          </Text>
        </Animated.View>

        {pastaMaisCheia && pastaMaisCheia.total > 0 && (
          <Animated.View entering={FadeInUp.delay(300).duration(500)} style={styles.card}>
            <Text style={styles.cardTitulo}>Pasta mais cheia</Text>
            <View style={styles.pastaLinha}>
              <View style={styles.pastaIcone}>
                <Ionicons name={pastaMaisCheia.lista.icone} size={20} color={colors.onPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.pastaNome}>{pastaMaisCheia.lista.nome}</Text>
                <Text style={styles.cardTexto}>
                  {pastaMaisCheia.total} {pastaMaisCheia.total === 1 ? "item" : "itens"}
                </Text>
              </View>
            </View>
          </Animated.View>
        )}

        <TouchableOpacity style={styles.sair} onPress={onSair}>
          <Ionicons name="log-out-outline" size={20} color={colors.primary} />
          <Text style={styles.sairTexto}>Sair da conta</Text>
        </TouchableOpacity>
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
      gap: 16,
    },

    titulo: {
      fontSize: 26,
      fontWeight: "800",
      color: colors.text,
    },

    cartao: {
      alignItems: "center",
      borderRadius: 24,
      paddingVertical: 28,
      paddingHorizontal: 20,
    },

    avatar: {
      width: 88,
      height: 88,
      borderRadius: 44,
      backgroundColor: "rgba(255, 255, 255, 0.2)",
      borderWidth: 3,
      borderColor: "rgba(255, 255, 255, 0.6)",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 14,
    },

    avatarTexto: {
      color: colors.onPrimary,
      fontSize: 32,
      fontWeight: "800",
    },

    nome: {
      color: colors.onPrimary,
      fontSize: 22,
      fontWeight: "800",
      textAlign: "center",
    },

    emailLinha: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 6,
      opacity: 0.9,
    },

    email: {
      color: colors.onPrimary,
      fontSize: 14,
    },

    estatisticas: {
      flexDirection: "row",
      gap: 10,
    },

    estatistica: {
      flex: 1,
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      paddingVertical: 14,
      gap: 4,
    },

    estatisticaValor: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.text,
    },

    estatisticaRotulo: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
    },

    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 18,
      gap: 10,
    },

    cardTitulo: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },

    cardTexto: {
      fontSize: 13,
      color: colors.textSecondary,
    },

    progressoCabecalho: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    progressoValor: {
      fontSize: 16,
      fontWeight: "800",
      color: colors.primary,
    },

    barraFundo: {
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.border,
      overflow: "hidden",
    },

    barra: {
      height: "100%",
      borderRadius: 5,
      backgroundColor: colors.primary,
    },

    pastaLinha: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },

    pastaIcone: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },

    pastaNome: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
    },

    sair: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
      paddingVertical: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.primary,
    },

    sairTexto: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.primary,
    },
  });
}
