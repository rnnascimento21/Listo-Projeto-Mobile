import { useState } from "react";

import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";
import type { Sessao } from "../types";
import { API_URL } from "../services/api";
import { ThemeToggleButton } from "../components/ThemeToggleButton";
import { LogoListo, LogoDeFundo } from "../components/LogoListo";

interface LoginProps {
  // Chamado quando o usuário clica em "Criar conta" (vai para a tela de cadastro).
  onCadastro: () => void;
  // Chamado quando o login dá certo, já com os dados do usuário e o token que o
  // backend devolveu (o SessaoContext guarda isso e o expo-router leva para as listas).
  onLoginSuccess: (sessao: Sessao) => void;
}

/**
 * Tela de login.
 *
 * Componente 100% React Native (View/TextInput/TouchableOpacity), sem
 * nenhum elemento de HTML — antes esta tela usava tags de web (<main>,
 * <input>, um arquivo .css), o que não funciona dentro do Expo.
 *
 * Ao enviar o formulário, chama o backend em POST /auth/login
 * (implementado em backend/server.js) para validar e-mail e senha.
 */
export default function Login({ onCadastro, onLoginSuccess }: LoginProps) {
  const { colors } = useTheme();
  // Os estilos dependem das cores do tema atual, então são recriados a
  // cada render (troca de tema é uma ação rara do usuário, não a cada
  // digitação, então isso não pesa em performance).
  const styles = criarStyles(colors);

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function handleLogin() {
    if (!email || !senha) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    setCarregando(true);

    try {
      // Envia e-mail/senha para o backend validar contra o banco de dados.
      const resposta = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        // Backend respondeu com erro (ex: 401 e-mail/senha incorretos).
        Alert.alert("Erro", dados.erro || "Não foi possível entrar.");
        return;
      }

      // dados.usuario = { id, nome, email } e dados.token, conforme devolvidos por
      // POST /auth/login em backend/server.js.
      Alert.alert("Sucesso", "Login realizado com sucesso!", [
        {
          text: "OK",
          onPress: () =>
            onLoginSuccess({ usuario: dados.usuario, token: dados.token }),
        },
      ]);
    } catch (error) {
      // Erro de rede: servidor fora do ar, URL errada, sem conexão, etc.
      Alert.alert("Erro", "Não foi possível conectar ao servidor.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={styles.area}>
      <LogoDeFundo />
      <ThemeToggleButton />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.card}>
          <View style={styles.logo}>
            <View style={styles.logoIcone}>
              <LogoListo tamanho={36} />
            </View>
            <Text style={styles.logoTexto}>
              List<Text style={styles.logoTextoDestaque}>ô</Text>
            </Text>
          </View>

          <Text style={styles.titulo}>Bem-vindo de volta!</Text>
          <Text style={styles.subtitulo}>
            Entre para continuar seus checklists.
          </Text>

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="seu@email.com"
            placeholderTextColor={colors.textSecondary}
            selectionColor={colors.primary}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Senha</Text>
          <View style={styles.senhaWrapper}>
            <TextInput
              style={styles.senhaInput}
              placeholder="Digite sua senha"
              placeholderTextColor={colors.textSecondary}
              selectionColor={colors.primary}
              secureTextEntry={!mostrarSenha}
              value={senha}
              onChangeText={setSenha}
            />
            <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)}>
              <Text style={styles.mostrarSenhaTexto}>
                {mostrarSenha ? "Ocultar" : "Mostrar"}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.botao}
            onPress={handleLogin}
            disabled={carregando}
          >
            <Text style={styles.botaoTexto}>
              {carregando ? "Entrando..." : "Entrar"}
            </Text>
          </TouchableOpacity>

          <View style={styles.rodape}>
            <Text style={styles.rodapeTexto}>Ainda não possui uma conta?</Text>
            <TouchableOpacity onPress={onCadastro}>
              <Text style={styles.rodapeLink}>Criar conta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    area: {
      flex: 1,
      backgroundColor: colors.background,
    },

    container: {
      flex: 1,
      justifyContent: "center",
      paddingHorizontal: 24,
    },

    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 24,
      borderWidth: 1,
      borderColor: colors.border,
    },

    logo: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 20,
    },

    logoIcone: {
      width: 36,
      height: 36,
      marginRight: 8,
    },

    logoTexto: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.text,
    },

    logoTextoDestaque: {
      color: colors.primary,
    },

    titulo: {
      fontSize: 20,
      fontWeight: "800",
      color: colors.text,
      textAlign: "center",
    },

    subtitulo: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: 4,
      marginBottom: 20,
    },

    label: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 6,
    },

    input: {
      height: 48,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      fontSize: 15,
      color: colors.text,
      marginBottom: 16,
    },

    senhaWrapper: {
      flexDirection: "row",
      alignItems: "center",
      height: 48,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      marginBottom: 16,
    },

    senhaInput: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
    },

    mostrarSenhaTexto: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.primary,
    },

    botao: {
      height: 50,
      backgroundColor: colors.primary,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 4,
    },

    botaoTexto: {
      color: colors.onPrimary,
      fontSize: 15,
      fontWeight: "700",
    },

    rodape: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: 20,
    },

    rodapeTexto: {
      color: colors.textSecondary,
      fontSize: 13,
    },

    rodapeLink: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: "700",
      marginLeft: 6,
    },
  });
}
