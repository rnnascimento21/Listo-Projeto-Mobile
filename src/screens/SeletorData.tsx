import { useEffect, useMemo, useState } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Calendar, LocaleConfig } from "react-native-calendars";

import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";
import { buscarFeriados, type Feriado } from "../services/feriados";

// Nomes de meses e dias em português (o padrão da biblioteca é inglês).
LocaleConfig.locales["pt-br"] = {
  monthNames: [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ],
  monthNamesShort: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  dayNames: ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"],
  dayNamesShort: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
  today: "Hoje",
};
LocaleConfig.defaultLocale = "pt-br";

// Cor fixa para os feriados: precisa contrastar com o roxo da seleção.
const COR_FERIADO = "#EA580C";

type SeletorDataProps = {
  visivel: boolean;
  dataSelecionada?: string;
  onSelecionar: (data: string) => void;
  onFechar: () => void;
};

// "AAAA-MM" de hoje, no fuso local (toISOString usaria UTC).
function mesDeHoje(): string {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
}

export function SeletorData({
  visivel,
  dataSelecionada,
  onSelecionar,
  onFechar,
}: SeletorDataProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  // Mês exibido no calendário ("AAAA-MM"), para saber de que ano buscar feriados.
  const [mesVisivel, setMesVisivel] = useState(() => dataSelecionada?.slice(0, 7) ?? mesDeHoje());
  const [feriados, setFeriados] = useState<Feriado[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(false);

  // Ao abrir o modal, volta para o mês da data selecionada (ou o atual).
  useEffect(() => {
    if (visivel) {
      setMesVisivel(dataSelecionada?.slice(0, 7) ?? mesDeHoje());
    }
  }, [visivel, dataSelecionada]);

  const anoVisivel = Number(mesVisivel.slice(0, 4));

  useEffect(() => {
    if (!visivel) return;

    let ativo = true;
    setCarregando(true);
    setErro(false);

    buscarFeriados(anoVisivel)
      .then((lista) => ativo && setFeriados(lista))
      .catch(() => {
        if (ativo) {
          setFeriados([]);
          setErro(true);
        }
      })
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, [visivel, anoVisivel]);

  const datasMarcadas = useMemo(() => {
    const marcadas: Record<string, object> = {};

    for (const feriado of feriados) {
      marcadas[feriado.date] = { marked: true, dotColor: COR_FERIADO };
    }

    if (dataSelecionada) {
      marcadas[dataSelecionada] = {
        ...marcadas[dataSelecionada],
        selected: true,
        selectedColor: colors.primary,
      };
    }

    return marcadas;
  }, [feriados, dataSelecionada, colors.primary]);

  const feriadosDoMes = feriados.filter((f) => f.date.startsWith(mesVisivel));

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={onFechar}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Escolha uma data</Text>

          <Calendar
            current={dataSelecionada}
            onDayPress={(dia) => {
              onSelecionar(dia.dateString);
              onFechar();
            }}
            onMonthChange={(mes) => setMesVisivel(mes.dateString.slice(0, 7))}
            markedDates={datasMarcadas}
            theme={{
              backgroundColor: colors.surface,
              calendarBackground: colors.surface,
              textSectionTitleColor: colors.textSecondary,
              selectedDayBackgroundColor: colors.primary,
              selectedDayTextColor: colors.onPrimary,
              todayTextColor: colors.primary,
              dayTextColor: colors.text,
              monthTextColor: colors.text,
              arrowColor: colors.primary,
            }}
          />

          <View style={styles.feriados}>
            {carregando ? (
              <ActivityIndicator color={colors.primary} />
            ) : erro ? (
              <Text style={styles.aviso}>Não foi possível carregar os feriados.</Text>
            ) : feriadosDoMes.length === 0 ? (
              <Text style={styles.aviso}>Nenhum feriado nacional neste mês.</Text>
            ) : (
              feriadosDoMes.map((feriado) => (
                <View key={feriado.date + feriado.name} style={styles.feriado}>
                  <View style={styles.ponto} />
                  <Text style={styles.feriadoTexto}>
                    {feriado.date.slice(8, 10)}/{feriado.date.slice(5, 7)} — {feriado.name}
                  </Text>
                </View>
              ))
            )}
            <Text style={styles.fonte}>Feriados nacionais: BrasilAPI</Text>
          </View>

          <TouchableOpacity style={styles.fechar} onPress={onFechar}>
            <Text style={styles.fecharTexto}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "center",
      padding: 20,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 16,
    },
    titulo: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 12,
      textAlign: "center",
    },
    feriados: {
      marginTop: 8,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 6,
    },
    feriado: { flexDirection: "row", alignItems: "center", gap: 8 },
    ponto: { width: 6, height: 6, borderRadius: 3, backgroundColor: COR_FERIADO },
    feriadoTexto: { color: colors.text, fontSize: 13 },
    aviso: { color: colors.textSecondary, fontSize: 13, textAlign: "center" },
    fonte: { color: colors.textSecondary, fontSize: 11, textAlign: "center", marginTop: 4 },
    fechar: { marginTop: 12, alignItems: "center", padding: 10 },
    fecharTexto: { color: colors.primary, fontWeight: "600" },
  });
}
