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
import { API_URL } from "../services/api";
import { ThemeToggleButton } from "../components/ThemeToggleButton";
import { LogoListo, LogoDeFundo } from "../components/LogoListo";

interface CadastroProps {
  // Chamado quando a conta é criada com sucesso ou o usuário clica em
  // "Fazer login" (a rota volta para a tela de login).
  onLogin: () => void;
}

/**
 * Tela de cadastro de novo usuário.
 *
 * Assim como a tela de Login, é um componente React Native puro (antes
 * usava HTML/CSS de web, incompatível com o Expo).
 *
 * Faz a validação básica dos campos no próprio app (campos obrigatórios,
 * senha mínima, confirmação de senha) e só então envia para o backend
 * em POST /auth/cadastro, que faz a validação final e grava o usuário
 * no banco (com a senha já criptografada via bcrypt).
 */
export default function Cadastro({ onLogin }: CadastroProps) {
  const { colors } = useTheme();
  const styles = criarStyles(colors);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function handleCadastro() {
    if (!nome || !email || !senha || !confirmarSenha) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    if (senha.length < 6) {
      Alert.alert("Atenção", "A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert("Atenção", "As senhas não coincidem.");
      return;
    }

    setCarregando(true);

    try {
      // Envia os dados para o backend criar o usuário no banco.
      const resposta = await fetch(`${API_URL}/auth/cadastro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        // Ex: e-mail já cadastrado (409) ou campo faltando (400).
        Alert.alert("Erro", dados.erro || "Não foi possível cadastrar.");
        return;
      }

      // Cadastro deu certo: avisa o usuário e manda ele fazer login.
      Alert.alert("Sucesso", "Conta criada com sucesso!", [
        { text: "OK", onPress: onLogin },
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

          <Text style={styles.titulo}>Crie sua conta</Text>
          <Text style={styles.subtitulo}>
            Organize suas tarefas de forma simples.
          </Text>

          <Text style={styles.label}>Nome completo</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite seu nome"
            placeholderTextColor={colors.textSecondary}
            selectionColor={colors.primary}
            value={nome}
            onChangeText={setNome}
          />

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
              placeholder="Mínimo 6 caracteres"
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

          <Text style={styles.label}>Confirmar senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite a senha novamente"
            placeholderTextColor={colors.textSecondary}
            selectionColor={colors.primary}
            secureTextEntry
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
          />

          <TouchableOpacity
            style={styles.botao}
            onPress={handleCadastro}
            disabled={carregando}
          >
            <Text style={styles.botaoTexto}>
              {carregando ? "Criando conta..." : "Criar minha conta"}
            </Text>
          </TouchableOpacity>

          <View style={styles.rodape}>
            <Text style={styles.rodapeTexto}>Já possui uma conta?</Text>
            <TouchableOpacity onPress={onLogin}>
              <Text style={styles.rodapeLink}>Fazer login</Text>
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
