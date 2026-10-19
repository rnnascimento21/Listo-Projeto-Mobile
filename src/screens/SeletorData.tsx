import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Calendar } from "react-native-calendars";

import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";

type SeletorDataProps = {
  visivel: boolean;
  dataSelecionada?: string;
  onSelecionar: (data: string) => void;
  onFechar: () => void;
};

export function SeletorData({
  visivel,
  dataSelecionada,
  onSelecionar,
  onFechar,
}: SeletorDataProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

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
            markedDates={
              dataSelecionada
                ? { [dataSelecionada]: { selected: true, selectedColor: colors.primary } }
                : {}
            }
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
    fechar: { marginTop: 12, alignItems: "center", padding: 10 },
    fecharTexto: { color: colors.primary, fontWeight: "600" },
  });
}