import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { Lista, Membro } from "../types";
import { requisicao } from "../services/api";
import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";

// Mesmo ritmo da sincronização das pastas, para os números acompanharem as mudanças.
const INTERVALO_ATUALIZACAO_MS = 3000;

type MembrosListaProps = {
  lista: Lista;
  usuarioId: number;
  // Elemento extra no topo da lista (ex: descrição na tela de Participantes)
  cabecalho?: React.ReactElement;
};

/**
 * Aba "Membros" da pasta: quem participa, quantos itens cada um adicionou
 * e concluiu, e a participação de cada um. O administrador pode remover
 * participantes.
 */
export function MembrosLista({ lista, usuarioId, cabecalho }: MembrosListaProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  const [membros, setMembros] = useState<Membro[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const dados = await requisicao<{ membros: Membro[] }>(`/listas/${lista.id}/membros`);
      setMembros(dados.membros);
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível carregar.");
    }
  }, [lista.id]);

  useEffect(() => {
    carregar();
    const intervalo = setInterval(carregar, INTERVALO_ATUALIZACAO_MS);
    return () => clearInterval(intervalo);
  }, [carregar]);

  const souAdministrador = lista.papel === "Administrador";

  function remover(membro: Membro) {
    Alert.alert(
      "Remover participante",
      `${membro.nome} deixará de ver a pasta "${lista.nome}".`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            try {
              await requisicao(`/listas/${lista.id}/membros/${membro.id}`, { metodo: "DELETE" });
              carregar();
            } catch (e) {
              Alert.alert("Erro", e instanceof Error ? e.message : "Tente novamente.");
            }
          },
        },
      ]
    );
  }

  if (!membros) {
    return (
      <View style={styles.carregando}>
        {erro ? (
          <Text style={styles.erro}>{erro}</Text>
        ) : (
          <ActivityIndicator color={colors.primary} />
        )}
      </View>
    );
  }

  const totalAdicionados = membros.reduce((soma, m) => soma + m.adicionados, 0);
  const totalComprados = membros.reduce((soma, m) => soma + m.comprados, 0);
  const totalAcoes = totalAdicionados + totalComprados;

  return (
    <FlatList
      data={membros}
      keyExtractor={(membro) => String(membro.id)}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.lista}
      ListHeaderComponent={
        <>
          {cabecalho}
          <View style={styles.resumo}>
            <Text style={styles.resumoTitulo}>Resumo do grupo</Text>
            <View style={styles.resumoLinha}>
              {[
                { valor: membros.length, rotulo: membros.length === 1 ? "Membro" : "Membros" },
                { valor: totalAdicionados, rotulo: "Adicionados" },
                { valor: totalComprados, rotulo: "Concluídos" },
              ].map((bloco) => (
                <View key={bloco.rotulo} style={styles.resumoBloco}>
                  <Text style={styles.resumoNumero}>{bloco.valor}</Text>
                  <Text style={styles.resumoRotulo}>{bloco.rotulo}</Text>
                </View>
              ))}
            </View>
          </View>
          <Text style={styles.secaoTitulo}>Participantes</Text>
        </>
      }
      renderItem={({ item: membro }) => {
        const souEu = membro.id === usuarioId;
        const participacao =
          totalAcoes > 0
            ? Math.round(((membro.adicionados + membro.comprados) / totalAcoes) * 100)
            : 0;

        return (
          <View style={[styles.card, souEu && styles.cardEu]}>
            <View style={styles.cardTopo}>
              <View style={[styles.avatar, souEu && { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarTexto}>{membro.nome.charAt(0).toUpperCase()}</Text>
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.nomeLinha}>
                  <Text style={styles.nome} numberOfLines={1}>
                    {membro.nome}
                  </Text>
                  {souEu && <Text style={styles.selo}>Você</Text>}
                </View>
                <Text style={styles.papel}>{membro.papel}</Text>
              </View>

              {souAdministrador && !souEu && (
                <TouchableOpacity
                  style={styles.remover}
                  onPress={() => remover(membro)}
                  accessibilityLabel={`Remover ${membro.nome}`}
                >
                  <Ionicons name="person-remove-outline" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.numeros}>
              {[
                { valor: membro.adicionados, rotulo: "Adicionados" },
                { valor: membro.comprados, rotulo: "Concluídos" },
                { valor: `${participacao}%`, rotulo: "Participação" },
              ].map((bloco) => (
                <View key={bloco.rotulo} style={styles.numero}>
                  <Text style={styles.numeroValor}>{bloco.valor}</Text>
                  <Text style={styles.numeroRotulo}>{bloco.rotulo}</Text>
                </View>
              ))}
            </View>

            <View style={styles.barraFundo}>
              <View style={[styles.barra, { width: `${participacao}%` }]} />
            </View>
          </View>
        );
      }}
    />
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    carregando: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 40 },
    erro: { color: colors.textSecondary, textAlign: "center" },
    lista: { paddingBottom: 30 },
    resumo: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
      padding: 18,
    },
    resumoTitulo: {
      fontSize: 12,
      fontWeight: "800",
      color: colors.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginBottom: 12,
    },
    resumoLinha: { flexDirection: "row" },
    resumoBloco: { flex: 1, alignItems: "center" },
    resumoNumero: { fontSize: 26, fontWeight: "800", color: colors.primary },
    resumoRotulo: { fontSize: 12.5, color: colors.textSecondary, marginTop: 2 },
    secaoTitulo: {
      fontSize: 12,
      fontWeight: "800",
      color: colors.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginTop: 20,
      marginBottom: 10,
    },
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
      padding: 16,
      marginBottom: 12,
      gap: 14,
    },
    cardEu: { borderColor: colors.primary, borderWidth: 2 },
    cardTopo: { flexDirection: "row", alignItems: "center", gap: 12 },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.primaryLight,
      justifyContent: "center",
      alignItems: "center",
    },
    avatarTexto: { color: colors.onPrimary, fontSize: 20, fontWeight: "800" },
    nomeLinha: { flexDirection: "row", alignItems: "center", gap: 8 },
    nome: { fontSize: 17, fontWeight: "800", color: colors.text, flexShrink: 1 },
    selo: {
      fontSize: 11.5,
      fontWeight: "700",
      color: colors.primary,
      backgroundColor: colors.primary + "1A",
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 8,
      overflow: "hidden",
    },
    papel: { fontSize: 13.5, color: colors.textSecondary, marginTop: 2 },
    remover: { padding: 8 },
    numeros: { flexDirection: "row", gap: 8 },
    numero: {
      flex: 1,
      alignItems: "center",
      backgroundColor: colors.surfaceElevated,
      borderRadius: 12,
      paddingVertical: 10,
    },
    numeroValor: { fontSize: 18, fontWeight: "800", color: colors.text },
    numeroRotulo: { fontSize: 11.5, color: colors.textSecondary, marginTop: 2 },
    barraFundo: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.border,
      overflow: "hidden",
    },
    barra: { height: "100%", borderRadius: 4, backgroundColor: colors.primary },
  });
}
