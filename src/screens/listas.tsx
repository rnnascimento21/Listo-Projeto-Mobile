import React, { useState, useEffect } from "react";
import {
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  View,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
  Layout,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from "react-native-reanimated";

import { Item, Lista, Usuario } from "../types";
import { SideMenu } from "../components/SideMenu";
import { useTheme } from "../theme/ThemeContext";
import type { ThemeColors } from "../theme/colors";

const EMOJIS_DISPONIVEIS = ["📁", "✈️", "🛒", "🏠", "💼", "🎉", "📚", "🍔", "🎁", "💊"];

type ListasProps = {
  usuario: Usuario;
  listas: Lista[];
  itens: Item[];
  setListas: React.Dispatch<React.SetStateAction<Lista[]>>;
  onAbrirLista: (listaId: string) => void;
  onCompartilhar: (listaId: string) => void;
  onExcluirLista: (listaId: string) => void;
  onAbrirPerfil: () => void;
  onAbrirConfiguracoes: () => void;
  onSair: () => void;
};

// Botão de emoji com "pop" de escala ao ser selecionado
function EmojiBotao({
  emoji,
  ativo,
  onPress,
  colors,
}: {
  emoji: string;
  ativo: boolean;
  onPress: () => void;
  colors: ThemeColors;
}) {
  const escala = useSharedValue(1);

  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }],
  }));

  const aoTocar = () => {
    escala.value = withSequence(
      withSpring(1.3, { damping: 8 }),
      withSpring(1, { damping: 8 })
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Animated.View style={estiloAnimado}>
      <TouchableOpacity
        style={[
          styles(colors).emojiBotao,
          ativo && styles(colors).emojiBotaoAtivo,
        ]}
        onPress={aoTocar}
        activeOpacity={0.8}
      >
        <Text style={styles(colors).emojiTexto}>{emoji}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// Card de pasta com entrada em cascata e leve "press" de escala
function CardPasta({
  lista,
  totalItens,
  index,
  colors,
  onAbrir,
  onCompartilhar,
  onExcluir,
}: {
  lista: Lista;
  totalItens: number;
  index: number;
  colors: ThemeColors;
  onAbrir: () => void;
  onCompartilhar: () => void;
  onExcluir: () => void;
}) {
  const escala = useSharedValue(1);
  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 80).springify().damping(14)}
        layout={Layout.springify()}
      style={estiloAnimado}

    >

      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={() => (escala.value = withSpring(0.97))}
        onPressOut={() => (escala.value = withSpring(1))}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onAbrir();
        }}
        onLongPress={onExcluir}
      >
        <LinearGradient
          colors={[colors.surface, colors.surfaceElevated ?? colors.surface]}
          style={styles(colors).card}
        >
          <LinearGradient
            colors={[colors.primary, colors.primaryLight ?? colors.primary]}
            style={styles(colors).cardIcone}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles(colors).cardEmoji}>{lista.emoji}</Text>
          </LinearGradient>

          <View style={styles(colors).cardTextos}>
            <Text style={styles(colors).cardNome}>{lista.nome}</Text>
            <Text style={styles(colors).cardSubtexto}>
              {totalItens} {totalItens === 1 ? "item" : "itens"}
            </Text>
          </View>

          <TouchableOpacity
  style={styles(colors).cardCompartilhar} onPress={onCompartilhar}>
  <Text style={styles(colors).cardCompartilharTexto}>🔗</Text>
</TouchableOpacity>

          <TouchableOpacity style={styles(colors).cardExcluir} onPress={onExcluir}>
            <Text style={styles(colors).cardExcluirTexto}>🗑️</Text>
          </TouchableOpacity>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function Listas({
  usuario,
  listas,
  itens,
  setListas,
  onAbrirLista,
  onCompartilhar,
  onExcluirLista,
  onAbrirPerfil,
  onAbrirConfiguracoes,
  onSair,
}: ListasProps) {
  const { colors } = useTheme();
  const s = styles(colors);

  const [menuAberto, setMenuAberto] = useState(false);
  const [nomeNovaLista, setNomeNovaLista] = useState("");
  const [emojiSelecionado, setEmojiSelecionado] = useState(EMOJIS_DISPONIVEIS[0]);
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string | null>(null);
  const categoriasDisponiveis = Array.from(new Set(listas.map((lista) => lista.emoji)));
  const listasFiltradas = categoriaSelecionada
    ? listas.filter((lista) => lista.emoji === categoriaSelecionada)
    : listas;

  const primeiroNome = usuario.nome.split(" ")[0];

  const adicionarLista = () => {
    if (!nomeNovaLista.trim()) return;

    const nomeFormatado = nomeNovaLista.trim();
    const nomeComMaiuscula =
      nomeFormatado.charAt(0).toUpperCase() + nomeFormatado.slice(1);

    const novaLista: Lista = {
      id: Date.now().toString(),
      nome: nomeComMaiuscula,
      emoji: emojiSelecionado,
    };

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setListas((atual) => [...atual, novaLista]);
    setNomeNovaLista("");
    setEmojiSelecionado(EMOJIS_DISPONIVEIS[0]);
    Keyboard.dismiss();
  };

  const confirmarExclusao = (lista: Lista) => {
    Alert.alert(
      "Excluir pasta",
      `Tem certeza que deseja excluir "${lista.nome}"? Todos os itens dela também serão apagados.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            onExcluirLista(lista.id);
          },
        },
      ]
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={{ flex: 1 }}>
        <LinearGradient
          colors={[colors.background, colors.primary + "15", colors.background]}
          style={StyleSheet.absoluteFill}
        />

        <SafeAreaView style={s.container}>
          <Animated.View entering={FadeInDown.duration(500)} style={s.header}>
            <View style={s.cabecalhoEsquerda}>
              <TouchableOpacity
                style={s.menuBotao}
                onPress={() => setMenuAberto(true)}
                accessibilityLabel="Abrir menu"
              >
                <Text style={s.menuIcone}>☰</Text>
              </TouchableOpacity>

              <View>
                <Text style={s.ola}>Olá, {primeiroNome} 👋</Text>
                <Text style={s.titulo}>Minhas pastas</Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(150).duration(500)} style={s.form}>
            <Text style={s.campoLabel}>Nova pasta</Text>
            <View style={s.inputWrapper}>
              <TextInput
                style={s.inputComIcone}
                placeholder="Ex: Viagem"
                placeholderTextColor={colors.textSecondary}
                value={nomeNovaLista}
                onChangeText={setNomeNovaLista}
                returnKeyType="done"
                onSubmitEditing={adicionarLista}
              />
            </View>

            <FlatList
              data={EMOJIS_DISPONIVEIS}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(emoji) => emoji}
              contentContainerStyle={s.emojiLista}
              renderItem={({ item: emoji }) => (
                <EmojiBotao
                  emoji={emoji}
                  ativo={emojiSelecionado === emoji}
                  onPress={() => setEmojiSelecionado(emoji)}
                  colors={colors}
                />
              )}
            />

            <TouchableOpacity
              onPress={adicionarLista}
              activeOpacity={0.85}
              onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryLight ?? colors.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={s.botao}
              >
                <Text style={s.botaoTexto}>+ Criar pasta</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
      {categoriasDisponiveis.length > 0 && (
  <View style={s.secaoCategorias}>
    <Text style={s.campoLabel}>Categorias</Text>
    <FlatList
      data={["Todas", ...categoriasDisponiveis]}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => item}
      contentContainerStyle={{ gap: 8 }}
      renderItem={({ item }) => {
        const ativo =
          item === "Todas"
            ? categoriaSelecionada === null
            : categoriaSelecionada === item;
        return (
          <TouchableOpacity
            onPress={() =>
              setCategoriaSelecionada(item === "Todas" ? null : item)
            }
            style={[s.chip, ativo && s.chipAtivo]}
          >
            <Text style={s.chipTexto}>{item}</Text>
          </TouchableOpacity>
        );
      }}
    />
  </View>
)}
          <FlatList
            data={listasFiltradas}
            keyExtractor={(lista) => lista.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.lista}
            renderItem={({ item: lista, index }) => {
              const totalItens = itens.filter((i) => i.listaId === lista.id).length;
              return (
                <CardPasta
                  lista={lista}
                  totalItens={totalItens}
                  index={index}
                  colors={colors}
                  onAbrir={() => onAbrirLista(lista.id)}
                  onCompartilhar={() => onCompartilhar(lista.id)}
                  onExcluir={() => confirmarExclusao(lista)}
                />
              );
            }}
            ListEmptyComponent={
              <Animated.View entering={FadeIn.delay(300)} style={s.vazio}>
                <Text style={s.vazioIcone}>🗂️</Text>
                <Text style={s.vazioTitulo}>Nenhuma pasta ainda</Text>
                <Text style={s.vazioTexto}>
                  Crie sua primeira pasta acima, ex: "Viagem" ou "Mercado".
                </Text>
              </Animated.View>
            }
          />

          <SideMenu
            visivel={menuAberto}
            usuario={usuario}
            aoFechar={() => setMenuAberto(false)}
            onAbrirPerfil={onAbrirPerfil}
            onAbrirConfiguracoes={onAbrirConfiguracoes}
            onSair={onSair}
          />
        </SafeAreaView>
      </View>
    </TouchableWithoutFeedback>
  );
}

function styles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 20 },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 20,
      paddingBottom: 20,
    },
    cabecalhoEsquerda: { flexDirection: "row", alignItems: "center", gap: 12 },
    menuBotao: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },
    menuIcone: { fontSize: 17, color: colors.text },
    ola: { fontSize: 14, color: colors.textSecondary },
    titulo: { marginTop: 3, fontSize: 28, fontWeight: "800", color: colors.text, letterSpacing: -0.5 },
    cardCompartilhar: {
       padding: 8,
},
cardCompartilharTexto: {
   fontSize: 17,
},
    form: { marginBottom: 22 },
    campoLabel: {
      fontSize: 11.5,
      fontWeight: "700",
      color: colors.textSecondary,
      marginBottom: 7,
      marginLeft: 4,
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    inputWrapper: {
      flexDirection: "row",
      alignItems: "center",
      height: 54,
      backgroundColor: colors.surface,
      borderRadius: 16,
      paddingHorizontal: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputComIcone: { flex: 1, fontSize: 15, color: colors.text, padding: 0 },

    emojiLista: { gap: 8, paddingBottom: 4, marginBottom: 12 },
    emojiBotao: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 8,
    },
    emojiBotaoAtivo: { borderColor: colors.primary, backgroundColor: colors.primary + "22" },
    emojiTexto: { fontSize: 19 },

    botao: {
      height: 54,
      borderRadius: 16,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 4,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 5,
    },
    botaoTexto: { color: colors.onPrimary, fontSize: 15, fontWeight: "700" },

    lista: { paddingBottom: 30 },
    card: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 18,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardIcone: {
      width: 48,
      height: 48,
      borderRadius: 14,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 14,
    },
    cardEmoji: { fontSize: 22 },
    cardTextos: { flex: 1 },
    cardNome: { fontSize: 16, fontWeight: "700", color: colors.text },
    cardSubtexto: { fontSize: 12.5, color: colors.textSecondary, marginTop: 2 },
    cardExcluir: { padding: 8 },
    cardExcluirTexto: { fontSize: 17 },
    secaoCategorias: { marginBottom: 22 },
chip: {
  paddingHorizontal: 14,
  paddingVertical: 8,
  borderRadius: 20,
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
},
chipAtivo: {
  backgroundColor: colors.primary + "22",
  borderColor: colors.primary,
},
chipTexto: { fontSize: 13, fontWeight: "600", color: colors.text },

    vazio: { alignItems: "center", paddingTop: 50 },
    vazioIcone: { fontSize: 45 },
    vazioTitulo: { marginTop: 15, fontSize: 18, fontWeight: "700", color: colors.text },
    vazioTexto: { marginTop: 5, color: colors.textSecondary, textAlign: "center", paddingHorizontal: 30 },
  });
}