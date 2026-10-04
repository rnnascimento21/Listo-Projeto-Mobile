import { useEffect, useRef } from "react";

import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../theme/ThemeContext";
import type { ThemeColors } from "../theme/colors";
import type { Usuario } from "../types";

const LARGURA_MENU = Math.min(300, Dimensions.get("window").width * 0.82);

type SideMenuProps = {
  visivel: boolean;
  usuario: Usuario;
  aoFechar: () => void;
  onAbrirPerfil: () => void;
  onAbrirConfiguracoes: () => void;
  onSair: () => void;
};

/**
 * Menu lateral (drawer) da HomeScreen, com os dados do usuário logado
 * e os atalhos para Perfil, Configurações e Sair.
 *
 * É construído "na mão" com Animated + Modal em vez de uma lib de
 * navegação (ex: React Navigation), porque o app inteiro já navega por
 * troca simples de tela controlada em App.tsx — trazer uma lib de
 * navegação só para este menu seria uma dependência nova e pesada para
 * um ganho pequeno.
 */
export function SideMenu({
  visivel,
  usuario,
  aoFechar,
  onAbrirPerfil,
  onAbrirConfiguracoes,
  onSair,
}: SideMenuProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = criarStyles(colors);

  // Começa fora da tela (à esquerda) e anima até 0 quando abre.
  const posicaoX = useRef(new Animated.Value(-LARGURA_MENU)).current;

  useEffect(() => {
    Animated.timing(posicaoX, {
      toValue: visivel ? 0 : -LARGURA_MENU,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [visivel, posicaoX]);

  // Fecha o menu antes de trocar de tela, pra não ficar aberto por
  // baixo quando o usuário voltar pra Home.
  function selecionar(acao: () => void) {
    aoFechar();
    acao();
  }

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="none"
      onRequestClose={aoFechar}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={aoFechar}
          accessibilityLabel="Fechar menu"
        />

        <Animated.View
          style={[
            styles.painel,
            {
              paddingTop: insets.top + 24,
              paddingBottom: insets.bottom + 20,
              transform: [{ translateX: posicaoX }],
            },
          ]}
        >
          <View style={styles.cabecalho}>
            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>
                {usuario.nome.charAt(0).toUpperCase()}
              </Text>
            </View>

            <Text style={styles.nome} numberOfLines={1}>
              {usuario.nome}
            </Text>

            <Text style={styles.email} numberOfLines={1}>
              {usuario.email}
            </Text>
          </View>

          <View style={styles.itens}>
            <TouchableOpacity
              style={styles.item}
              onPress={() => selecionar(onAbrirPerfil)}
            >
              <Ionicons
                name="person-outline"
                size={20}
                color={colors.text}
                style={styles.itemIcone}
              />
              <Text style={styles.itemTexto}>Perfil</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.item}
              onPress={() => selecionar(onAbrirConfiguracoes)}
            >
              <Ionicons
                name="settings-outline"
                size={20}
                color={colors.text}
                style={styles.itemIcone}
              />
              <Text style={styles.itemTexto}>Configurações</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.sair}
            onPress={() => selecionar(onSair)}
          >
            <Ionicons
              name="log-out-outline"
              size={20}
              color={colors.primary}
              style={styles.itemIcone}
            />
            <Text style={styles.sairTexto}>Sair</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      flexDirection: "row",
      backgroundColor: "rgba(0,0,0,0.4)",
    },

    painel: {
      width: LARGURA_MENU,
      height: "100%",
      backgroundColor: colors.surface,
      paddingHorizontal: 20,
      borderRightWidth: 1,
      borderRightColor: colors.border,
    },

    cabecalho: {
      marginBottom: 24,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 12,
    },

    avatarTexto: {
      color: colors.onPrimary,
      fontSize: 22,
      fontWeight: "800",
    },

    nome: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
    },

    email: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },

    itens: {
      flex: 1,
      gap: 4,
    },

    item: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 12,
    },

    itemIcone: {
      width: 24,
      textAlign: "center",
    },

    itemTexto: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.text,
    },

    sair: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },

    sairTexto: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.primary,
    },
  });
}
