import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  type KeyboardTypeOptions,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";

export type CampoDoFormulario = {
  chave: string;
  rotulo: string;
  placeholder?: string;
  valorInicial?: string;
  teclado?: KeyboardTypeOptions;
  // Ex: máscara de dinheiro; recebe o texto digitado e devolve o texto formatado
  mascara?: (texto: string) => string;
  maiusculas?: boolean;
  tamanhoMaximo?: number;
};

type ModalFormularioProps = {
  visivel: boolean;
  titulo: string;
  descricao?: string;
  campos: CampoDoFormulario[];
  rotuloConfirmar: string;
  // Pode ser async; se lançar erro, a mensagem aparece dentro do modal
  onConfirmar: (valores: Record<string, string>) => void | Promise<void>;
  onFechar: () => void;
};

/**
 * Modal pequeno com um ou mais campos de texto e os botões Cancelar/Confirmar.
 * Usado para renomear pasta, entrar com código e editar item.
 */
export function ModalFormulario({
  visivel,
  titulo,
  descricao,
  campos,
  rotuloConfirmar,
  onConfirmar,
  onFechar,
}: ModalFormularioProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  const [valores, setValores] = useState<Record<string, string>>({});
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Toda vez que abre, começa com os valores iniciais dos campos.
  useEffect(() => {
    if (visivel) {
      setValores(Object.fromEntries(campos.map((c) => [c.chave, c.valorInicial ?? ""])));
      setErro(null);
      setEnviando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visivel]);

  async function confirmar() {
    setErro(null);
    setEnviando(true);

    try {
      await onConfirmar(valores);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Algo deu errado.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={onFechar}>
      <KeyboardAvoidingView
        style={styles.fundo}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onFechar} />

        <View style={styles.caixa}>
          <Text style={styles.titulo}>{titulo}</Text>
          {descricao && <Text style={styles.descricao}>{descricao}</Text>}

          {campos.map((campo, indice) => (
            <View key={campo.chave} style={styles.campo}>
              <Text style={styles.rotulo}>{campo.rotulo}</Text>
              <TextInput
                style={[styles.input, campo.maiusculas && styles.inputCodigo]}
                value={valores[campo.chave] ?? ""}
                onChangeText={(texto) =>
                  setValores((atual) => ({
                    ...atual,
                    [campo.chave]: campo.mascara ? campo.mascara(texto) : texto,
                  }))
                }
                placeholder={campo.placeholder}
                placeholderTextColor={colors.textSecondary}
                selectionColor={colors.primary}
                keyboardType={campo.teclado}
                autoCapitalize={campo.maiusculas ? "characters" : "sentences"}
                autoCorrect={!campo.maiusculas}
                maxLength={campo.tamanhoMaximo}
                autoFocus={indice === 0}
                returnKeyType={indice === campos.length - 1 ? "done" : "next"}
                onSubmitEditing={indice === campos.length - 1 ? confirmar : undefined}
              />
            </View>
          ))}

          {erro && <Text style={styles.erro}>{erro}</Text>}

          <View style={styles.botoes}>
            <TouchableOpacity style={styles.botaoCancelar} onPress={onFechar}>
              <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.botaoConfirmar, enviando && { opacity: 0.7 }]}
              onPress={confirmar}
              disabled={enviando}
            >
              {enviando ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text style={styles.botaoConfirmarTexto}>{rotuloConfirmar}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    fundo: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "center",
      padding: 24,
    },
    caixa: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 22,
    },
    titulo: { fontSize: 19, fontWeight: "800", color: colors.text },
    descricao: { marginTop: 6, fontSize: 14, color: colors.textSecondary },
    campo: { marginTop: 16 },
    rotulo: {
      fontSize: 11.5,
      fontWeight: "700",
      color: colors.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginBottom: 6,
    },
    input: {
      height: 50,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingHorizontal: 14,
      fontSize: 15,
      color: colors.text,
    },
    inputCodigo: {
      fontSize: 22,
      fontWeight: "800",
      letterSpacing: 4,
      textAlign: "center",
    },
    erro: { marginTop: 12, fontSize: 13, fontWeight: "600", color: "#DC2626" },
    botoes: { flexDirection: "row", gap: 10, marginTop: 20 },
    botaoCancelar: {
      flex: 1,
      height: 48,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },
    botaoCancelarTexto: { fontSize: 15, fontWeight: "700", color: colors.text },
    botaoConfirmar: {
      flex: 1,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    botaoConfirmarTexto: { fontSize: 15, fontWeight: "700", color: colors.onPrimary },
  });
}
