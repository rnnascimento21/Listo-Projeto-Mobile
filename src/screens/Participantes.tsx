import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { Lista } from "../types";
import { useTheme } from "../context/ThemeContext";
import { BotaoVoltar } from "../components/BotaoVoltar";
import { MembrosLista } from "../components/MembrosLista";

type Props = {
  lista: Lista;
  usuarioId: number;
  onVoltar: () => void;
};

/**
 * Participantes da pasta, vindos do servidor (mesmo conteúdo da aba
 * "Membros" dentro da pasta). O administrador pode remover participantes.
 */
export default function Participantes({ lista, usuarioId, onVoltar }: Props) {
  const { colors } = useTheme();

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
          Participantes
        </Text>

        <View style={{ width: 60 }} />
      </View>

      <View style={styles.conteudo}>
        <MembrosLista
          lista={lista}
          usuarioId={usuarioId}
          cabecalho={
            <View style={styles.info}>
              <Text style={[styles.nomeLista, { color: colors.text }]}>
                <Ionicons name={lista.icone} size={20} color={colors.primary} />{" "}
                {lista.nome}
              </Text>

              <Text style={[styles.descricao, { color: colors.textSecondary }]}>
                {lista.papel === "Administrador"
                  ? "Você é o administrador: pode remover participantes."
                  : "Quem participa desta pasta com você."}
              </Text>
            </View>
          }
        />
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
    paddingHorizontal: 20,
  },

  info: {
    paddingTop: 10,
    paddingBottom: 16,
  },

  nomeLista: {
    fontSize: 20,
    fontWeight: "700",
  },

  descricao: {
    marginTop: 6,
    fontSize: 14,
  },
});
