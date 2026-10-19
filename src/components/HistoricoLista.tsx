import { SectionList, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { Item } from "../types";
import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";

const DIAS_DA_SEMANA = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

// "2026-09-06T14:30:00Z" -> "Domingo, 6 de setembro"
function tituloDoDia(data: Date) {
  return `${DIAS_DA_SEMANA[data.getDay()]}, ${data.getDate()} de ${MESES[data.getMonth()]}`;
}

function hora(data: Date) {
  return `${String(data.getHours()).padStart(2, "0")}:${String(data.getMinutes()).padStart(2, "0")}`;
}

type Secao = { titulo: string; data: Item[] };

// Agrupa os itens concluídos pelo dia em que foram concluídos (mais recentes primeiro).
function agruparPorDia(itens: Item[]): Secao[] {
  const concluidos = itens
    .filter((item) => item.concluido)
    .sort((a, b) => (b.concluidoEm ?? "").localeCompare(a.concluidoEm ?? ""));

  const secoes: Secao[] = [];

  for (const item of concluidos) {
    const titulo = item.concluidoEm ? tituloDoDia(new Date(item.concluidoEm)) : "Sem data";
    const ultima = secoes[secoes.length - 1];

    if (ultima?.titulo === titulo) {
      ultima.data.push(item);
    } else {
      secoes.push({ titulo, data: [item] });
    }
  }

  return secoes;
}

type HistoricoListaProps = {
  itens: Item[]; // itens da pasta aberta
};

/**
 * Aba "Histórico" da pasta: o que já foi concluído, separado por dia,
 * com quem concluiu e a hora.
 */
export function HistoricoLista({ itens }: HistoricoListaProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  const secoes = agruparPorDia(itens);
  const totalConcluidos = secoes.reduce((soma, secao) => soma + secao.data.length, 0);

  return (
    <SectionList
      sections={secoes}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.lista}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View style={styles.resumo}>
          <View style={styles.resumoBloco}>
            <Text style={styles.resumoNumero}>{totalConcluidos}</Text>
            <Text style={styles.resumoRotulo}>
              {totalConcluidos === 1 ? "item concluído" : "itens concluídos"}
            </Text>
          </View>
          <View style={styles.resumoDivisor} />
          <View style={styles.resumoBloco}>
            <Text style={[styles.resumoNumero, { color: colors.primaryLight }]}>
              {secoes.length}
            </Text>
            <Text style={styles.resumoRotulo}>{secoes.length === 1 ? "dia" : "dias"}</Text>
          </View>
        </View>
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.secaoCabecalho}>
          <Text style={styles.secaoTitulo}>{section.titulo}</Text>
          <Text style={styles.secaoContador}>
            {section.data.length} {section.data.length === 1 ? "item" : "itens"}
          </Text>
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.linha}>
          <View style={styles.check}>
            <Ionicons name="checkmark" size={14} color={colors.success} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.nome} numberOfLines={1}>
              {item.nome}
            </Text>
            {item.concluidoPor && (
              <Text style={styles.quem}>por {item.concluidoPor.split(" ")[0]}</Text>
            )}
          </View>
          {item.concluidoEm && (
            <Text style={styles.hora}>{hora(new Date(item.concluidoEm))}</Text>
          )}
        </View>
      )}
      ListEmptyComponent={
        <View style={styles.vazio}>
          <Ionicons name="time-outline" size={48} color={colors.primary} />
          <Text style={styles.vazioTitulo}>Nada concluído ainda</Text>
          <Text style={styles.vazioTexto}>
            Os itens marcados como concluídos aparecem aqui, separados por dia.
          </Text>
        </View>
      }
    />
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    lista: { paddingBottom: 30 },
    resumo: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
      paddingVertical: 16,
      marginBottom: 8,
    },
    resumoBloco: { flex: 1, alignItems: "center" },
    resumoDivisor: { width: 1, backgroundColor: colors.border },
    resumoNumero: { fontSize: 28, fontWeight: "800", color: colors.primary },
    resumoRotulo: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    secaoCabecalho: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 18,
      marginBottom: 8,
    },
    secaoTitulo: {
      fontSize: 12,
      fontWeight: "800",
      color: colors.text,
      textTransform: "uppercase",
      letterSpacing: 0.8,
    },
    secaoContador: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.primary,
      backgroundColor: colors.primary + "1A",
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
      overflow: "hidden",
    },
    linha: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.surfaceElevated,
      borderRadius: 14,
      padding: 14,
      marginBottom: 8,
    },
    check: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.success + "1F",
      justifyContent: "center",
      alignItems: "center",
    },
    nome: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.textSecondary,
      textDecorationLine: "line-through",
    },
    quem: { fontSize: 12, color: colors.primary, fontWeight: "600", marginTop: 2 },
    hora: { fontSize: 13, color: colors.textSecondary },
    vazio: { alignItems: "center", paddingTop: 40 },
    vazioTitulo: { marginTop: 15, fontSize: 18, fontWeight: "700", color: colors.text },
    vazioTexto: {
      marginTop: 6,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
      paddingHorizontal: 20,
    },
  });
}
