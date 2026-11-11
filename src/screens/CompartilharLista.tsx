import { useState } from "react";
import {
  Alert,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeOut } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";

import { Lista } from "../types";
import { BotaoVoltar } from "../components/BotaoVoltar";
import { useTheme } from "../context/ThemeContext";

type Props = {
  lista: Lista;
  onVoltar: () => void;
  onGerenciarParticipantes: () => void;
};

/**
 * Tela de compartilhamento: mostra o código único da pasta (gerado pelo
 * backend). Quem recebe o código entra na pasta pelo botão "Tenho um
 * código" da tela Minhas pastas.
 */
export default function CompartilharLista({
  lista,
  onVoltar,
  onGerenciarParticipantes,
}: Props) {
  const { colors } = useTheme();
  const [copiado, setCopiado] = useState(false);

  // Pasta recém-criada: o código chega do servidor na próxima sincronização.
  const codigo = lista.codigoCompartilhamento;

  async function copiarCodigo() {
    if (!codigo) {
      Alert.alert(
        "Código ainda não disponível",
        "O código chega do servidor em alguns segundos. Confira se o backend (npm run server) está rodando."
      );
      return;
    }

    try {
      // Limite de 3 s: se a área de transferência travar, cai no alerta de erro
      // em vez de o botão ficar sem resposta.
      await Promise.race([
        Clipboard.setStringAsync(codigo),
        new Promise((_, rejeitar) =>
          setTimeout(() => rejeitar(new Error("tempo esgotado")), 3000)
        ),
      ]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCopiado(true);
      // O aviso "Código copiado!" é desenhado na própria tela: o Alert nativo
      // sumia junto com a confirmação de cópia que o Android 13+ mostra.
      setTimeout(() => setCopiado(false), 2000);
    } catch (erro) {
      // Se a área de transferência falhar, ao menos mostra o código para anotar.
      console.error("Erro ao copiar código:", erro);
      Alert.alert("Não foi possível copiar", `Anote o código: ${codigo}`);
    }
  }

  function enviarCodigo() {
    if (!codigo) return;

    Share.share({
      message: `Entre na minha pasta "${lista.nome}" no Listô! Abra o app, toque em "Tenho um código" e digite: ${codigo}`,
    });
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
          Envie o código abaixo. A outra pessoa toca em "Tenho um código" na
          tela de pastas e passa a ver e editar esta lista com você.
        </Text>

        <View
          style={[
            styles.codigoContainer,
            { backgroundColor: colors.surface, borderColor: colors.border },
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

          <Text style={[styles.codigo, { color: colors.primary }]} selectable>
            {codigo ?? "······"}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.botao,
            { backgroundColor: colors.primary },
            !codigo && { opacity: 0.5 },
          ]}
          onPress={enviarCodigo}
          disabled={!codigo}
        >
          <Ionicons name="paper-plane-outline" size={18} color="#FFFFFF" />
          <Text style={styles.botaoTexto}>
            Enviar código
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.botaoSecundario,
            { borderColor: colors.primary },
            !codigo && { opacity: 0.5 },
          ]}
          onPress={copiarCodigo}
        >
          <Ionicons
            name={copiado ? "checkmark" : "copy-outline"}
            size={18}
            color={colors.primary}
          />
          <Text
            style={[
              styles.botaoSecundarioTexto,
              { color: colors.primary },
            ]}
          >
            {copiado ? "Copiado!" : "Copiar código"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.botaoSecundario,
            { borderColor: colors.border },
          ]}
          onPress={onGerenciarParticipantes}
        >
          <Ionicons name="people-outline" size={18} color={colors.text} />
          <Text
            style={[
              styles.botaoSecundarioTexto,
              { color: colors.text },
            ]}
          >
            Participantes ({lista.totalMembros})
          </Text>
        </TouchableOpacity>
      </View>

      {copiado && (
        <Animated.View
          entering={FadeInDown.duration(200)}
          exiting={FadeOut.duration(200)}
          style={[styles.aviso, { backgroundColor: colors.success }]}
        >
          <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
          <Text style={styles.avisoTexto}>Código {codigo} copiado!</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  aviso: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  avisoTexto: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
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
    paddingTop: 30,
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
    marginBottom: 26,
  },

  codigoContainer: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },

  codigoLabel: {
    fontSize: 12,
    fontWeight: "700",
  },

  codigo: {
    fontSize: 36,
    fontWeight: "800",
    marginTop: 10,
    letterSpacing: 6,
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
