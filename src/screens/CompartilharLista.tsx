import React from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { Lista } from "../types";
import { BotaoVoltar } from "../components/BotaoVoltar";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  lista: Lista;
  onVoltar: () => void;
  onGerenciarParticipantes: () => void;
};

export default function CompartilharLista({
  lista,
  onVoltar,
  onGerenciarParticipantes,
}: Props) {
  const { colors } = useTheme();

  const codigo = lista.codigoCompartilhamento ?? "LISTA123";

  function copiarCodigo() {
    Alert.alert(
      "Código de compartilhamento",
      `Código: ${codigo}\n\nNa versão inicial, o código é apenas demonstrativo.`
    );
  }

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View style={styles.header}>
        <BotaoVoltar onPress={onVoltar} />

        <Text style={[styles.titulo, { color: colors.text }]}>
          Compartilhar lista
        </Text>

        <View style={{ width: 60 }} />
      </View>

      <View style={styles.conteudo}>
        <Ionicons name={lista.icone} size={64} color={colors.primary} />

        <Text style={[styles.nomeLista, { color: colors.text }]}>
          {lista.nome}
        </Text>

        <Text
          style={[
            styles.descricao,
            { color: colors.textSecondary },
          ]}
        >
          Compartilhe esta lista com outras pessoas usando o código abaixo.
        </Text>

        <View
          style={[
            styles.codigoContainer,
            { backgroundColor: colors.background },
          ]}
        >
          <Text
            style={[
              styles.codigoLabel,
              { color: colors.textSecondary },
            ]}
          >
            CÓDIGO DE COMPARTILHAMENTO
          </Text>

          <Text style={[styles.codigo, { color: colors.primary }]}>
            {codigo}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.botao,
            { backgroundColor: colors.primary },
          ]}
          onPress={copiarCodigo}
        >
          <Ionicons name="copy-outline" size={18} color="#FFFFFF" />
          <Text style={styles.botaoTexto}>
            Copiar código
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.botaoSecundario,
            { borderColor: colors.primary },
          ]}
          onPress={onGerenciarParticipantes}
        >
          <Ionicons name="people-outline" size={18} color={colors.primary} />
          <Text
            style={[
              styles.botaoSecundarioTexto,
              { color: colors.primary },
            ]}
          >
            Gerenciar participantes
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },

  titulo: {
    fontSize: 20,
    fontWeight: "700",
  },

  conteudo: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 40,
  },

  nomeLista: {
    fontSize: 26,
    fontWeight: "700",
    marginTop: 12,
  },

  descricao: {
    textAlign: "center",
    fontSize: 15,
    marginTop: 12,
    marginBottom: 30,
  },

  codigoContainer: {
    width: "100%",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },

  codigoLabel: {
    fontSize: 12,
    fontWeight: "700",
  },

  codigo: {
    fontSize: 32,
    fontWeight: "800",
    marginTop: 10,
    letterSpacing: 2,
  },

  botao: {
    width: "100%",
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
  },

  botaoTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  botaoSecundario: {
    width: "100%",
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    borderWidth: 1,
  },

  botaoSecundarioTexto: {
    fontSize: 16,
    fontWeight: "700",
  },
});