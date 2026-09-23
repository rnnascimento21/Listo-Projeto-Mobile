import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../theme/ThemeContext";
import type { ThemeColors } from "../theme/colors";
import type { Usuario } from "../types";

type PerfilProps = {
  usuario: Usuario;
  onVoltar: () => void;
};

/**
 * Tela de perfil: mostra os dados do usuário que fez login (nome e
 * e-mail vêm da resposta de POST /auth/login, guardados em App.tsx).
 */
export default function Perfil({ usuario, onVoltar }: PerfilProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  return (
    <SafeAreaView style={styles.area}>
      <View style={styles.cabecalho}>
        <TouchableOpacity onPress={onVoltar} accessibilityLabel="Voltar">
          <Text style={styles.voltarTexto}>{"‹ Voltar"}</Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>Perfil</Text>
      </View>

      <View style={styles.conteudo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>
            {usuario.nome.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Nome</Text>
          <Text style={styles.valor}>{usuario.nome}</Text>

          <View style={styles.separador} />

          <Text style={styles.label}>E-mail</Text>
          <Text style={styles.valor}>{usuario.email}</Text>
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
      flex: 1,
      alignItems: "center",
      paddingHorizontal: 24,
      paddingTop: 20,
    },

    avatar: {
      width: 88,
      height: 88,
      borderRadius: 44,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 24,
    },

    avatarTexto: {
      color: colors.onPrimary,
      fontSize: 34,
      fontWeight: "800",
    },

    card: {
      width: "100%",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 20,
    },

    label: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
      textTransform: "uppercase",
      marginBottom: 4,
    },

    valor: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.text,
    },

    separador: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 16,
    },
  });
}
