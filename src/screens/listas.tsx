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
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
  FadeOut,
  LinearTransition,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

import { Item, Lista, Usuario } from "../types";
import { SideMenu } from "../components/SideMenu";
import { useFiltroCategoria } from "../hooks/useFiltroCategoria";
import { usePopAoSelecionar } from "../hooks/usePopAoSelecionar";
import {
  CATEGORIAS,
  ICONE_PADRAO,
  nomeDaCategoria,
  type IconeCategoria,
} from "../utils/categorias";
import { useTheme } from "../theme/ThemeContext";
import type { ThemeColors } from "../theme/colors";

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

// Grade de ícones de categoria: 5 por linha, com tamanho calculado pela largura da tela
const ICONES_POR_LINHA = 5;
const ESPACO_ENTRE_ICONES = 8;
const PADDING_TELA = 20;
const TAMANHO_MAXIMO_ICONE = 56;

// Botão de categoria (ícone) com efeito de mola ao ser selecionado
function IconeBotao({
  icone,
  nome,
  ativo,
  tamanho,
  onPress,
  colors,
}: {
  icone: IconeCategoria;
  nome: string;
  ativo: boolean;
  tamanho: number;
  onPress: () => void;
  colors: ThemeColors;
}) {
  const s = styles(colors);
  const estiloAnimado = usePopAoSelecionar(ativo);

  const aoTocar = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Animated.View style={estiloAnimado}>
      <TouchableOpacity
        style={[
          s.iconeBotao,
          { width: tamanho, height: tamanho, borderRadius: tamanho * 0.3 },
          ativo && s.iconeBotaoAtivo,
        ]}
        onPress={aoTocar}
        activeOpacity={0.8}
        accessibilityLabel={`Categoria ${nome}`}
      >
        <Ionicons
          name={icone}
          size={tamanho * 0.45}
          color={ativo ? colors.primary : colors.textSecondary}
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

// Botão do filtro de categorias (ícone + nome), com o mesmo efeito de mola
function CategoriaChip({
  rotulo,
  icone,
  ativo,
  onPress,
  colors,
}: {
  rotulo: string;
  icone: keyof typeof Ionicons.glyphMap;
  ativo: boolean;
  onPress: () => void;
  colors: ThemeColors;
}) {
  const s = styles(colors);
  const estiloAnimado = usePopAoSelecionar(ativo);

  const aoTocar = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Animated.View style={estiloAnimado}>
      <TouchableOpacity
        style={[s.chip, ativo && s.chipAtivo]}
        onPress={aoTocar}
        activeOpacity={0.8}
      >
        <Ionicons
          name={icone}
          size={14}
          color={ativo ? colors.primary : colors.textSecondary}
        />
        <Text style={s.chipTexto}>{rotulo}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// Mola firme: assenta rápido, sem ficar balançando
const MOLA_FIRME = { damping: 18, stiffness: 220 };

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
  const s = styles(colors);
  const escala = useSharedValue(1);
  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }],
  }));

  return (
    <Animated.View
      // Entrada curta, com cascata limitada para não demorar em listas grandes
      entering={FadeInDown.delay(Math.min(index, 6) * 50).duration(260)}
      exiting={FadeOut.duration(150)}
      style={estiloAnimado}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={() => (escala.value = withSpring(0.97, MOLA_FIRME))}
        onPressOut={() => (escala.value = withSpring(1, MOLA_FIRME))}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onAbrir();
        }}
        onLongPress={onExcluir}
      >
        <LinearGradient
          colors={[colors.surface, colors.surfaceElevated ?? colors.surface]}
          style={s.card}
        >
          <LinearGradient
            colors={[colors.primary, colors.primaryLight ?? colors.primary]}
            style={s.cardIcone}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name={lista.icone} size={22} color={colors.onPrimary} />
          </LinearGradient>

          <View style={s.cardTextos}>
            <Text style={s.cardNome}>{lista.nome}</Text>
            <Text style={s.cardSubtexto}>
              {totalItens} {totalItens === 1 ? "item" : "itens"}
            </Text>
          </View>

          <TouchableOpacity
            style={s.cardCompartilhar}
            onPress={onCompartilhar}
            accessibilityLabel="Compartilhar pasta"
          >
            <Ionicons name="share-social-outline" size={19} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={s.cardExcluir}
            onPress={onExcluir}
            accessibilityLabel="Excluir pasta"
          >
            <Ionicons name="trash-outline" size={19} color={colors.textSecondary} />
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
  const { colors, degradeAtivo } = useTheme();
  const s = styles(colors);
  const { width: larguraTela } = useWindowDimensions();

  // Tamanho de cada ícone para caberem 5 por linha em qualquer tela
  const tamanhoIcone = Math.min(
    TAMANHO_MAXIMO_ICONE,
    Math.floor(
      (larguraTela - PADDING_TELA * 2 - ESPACO_ENTRE_ICONES * (ICONES_POR_LINHA - 1)) /
        ICONES_POR_LINHA
    )
  );

  const [menuAberto, setMenuAberto] = useState(false);
  const [nomeNovaLista, setNomeNovaLista] = useState("");
  const [iconeSelecionado, setIconeSelecionado] =
    useState<IconeCategoria>(ICONE_PADRAO);
  const {
    categoriasDisponiveis,
    categoriaSelecionada,
    setCategoriaSelecionada,
    listasFiltradas,
  } = useFiltroCategoria(listas);

  const primeiroNome = usuario.nome.split(" ")[0];

  const adicionarLista = () => {
    if (!nomeNovaLista.trim()) return;

    const nomeFormatado = nomeNovaLista.trim();
    const nomeComMaiuscula =
      nomeFormatado.charAt(0).toUpperCase() + nomeFormatado.slice(1);

    const novaLista: Lista = {
      id: Date.now().toString(),
      nome: nomeComMaiuscula,
      icone: iconeSelecionado,
    };

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setListas((atual) => [...atual, novaLista]);
    setNomeNovaLista("");
    setIconeSelecionado(ICONE_PADRAO);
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
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {/* Degradê roxo de fundo (pode ser desligado nas Configurações) */}
        {degradeAtivo && (
          <LinearGradient
            colors={[colors.background, colors.primary + "15", colors.background]}
            style={StyleSheet.absoluteFill}
          />
        )}

        <SafeAreaView style={s.container}>
          <Animated.View entering={FadeInDown.duration(500)} style={s.header}>
            <View style={s.cabecalhoEsquerda}>
              <TouchableOpacity
                style={s.menuBotao}
                onPress={() => setMenuAberto(true)}
                accessibilityLabel="Abrir menu"
              >
                <Ionicons name="menu" size={20} color={colors.text} />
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
                selectionColor={colors.primary}
                value={nomeNovaLista}
                onChangeText={setNomeNovaLista}
                returnKeyType="done"
                onSubmitEditing={adicionarLista}
              />
            </View>

            <View style={s.iconeGrade}>
              {CATEGORIAS.map((categoria) => (
                <IconeBotao
                  key={categoria.icone}
                  icone={categoria.icone}
                  nome={categoria.nome}
                  ativo={iconeSelecionado === categoria.icone}
                  tamanho={tamanhoIcone}
                  onPress={() => setIconeSelecionado(categoria.icone)}
                  colors={colors}
                />
              ))}
            </View>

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
                <Ionicons name="add" size={20} color={colors.onPrimary} />
                <Text style={s.botaoTexto}>Criar pasta</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
      {categoriasDisponiveis.length > 0 && (
  <View style={s.secaoCategorias}>
    <Text style={s.campoLabel}>Categorias</Text>
    <FlatList
      // null = "Todas"; os demais são os ícones das categorias em uso
      data={[null, ...categoriasDisponiveis]}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => item ?? "todas"}
      contentContainerStyle={s.chipLista}
      renderItem={({ item }) => (
        <CategoriaChip
          rotulo={item ? nomeDaCategoria(item) : "Todas"}
          icone={item ?? "apps-outline"}
          ativo={categoriaSelecionada === item}
          onPress={() => setCategoriaSelecionada(item)}
          colors={colors}
        />
      )}
    />
  </View>
)}
          <Animated.FlatList
            data={listasFiltradas}
            keyExtractor={(lista) => lista.id}
            // Quando pastas entram/saem (criar, excluir ou trocar de categoria),
            // as demais deslizam para o lugar com mola firme
            itemLayoutAnimation={LinearTransition.springify()
              .damping(MOLA_FIRME.damping)
              .stiffness(MOLA_FIRME.stiffness)}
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
                <Ionicons name="folder-open-outline" size={48} color={colors.primary} />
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
    container: { flex: 1, paddingHorizontal: PADDING_TELA },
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
    ola: { fontSize: 14, color: colors.textSecondary },
    titulo: { marginTop: 3, fontSize: 28, fontWeight: "800", color: colors.text, letterSpacing: -0.5 },
    cardCompartilhar: { padding: 8 },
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

    iconeGrade: {
      flexDirection: "row",
      flexWrap: "wrap",
      // Distribui os botões de ponta a ponta, sem sobra no lado direito
      justifyContent: "space-between",
      gap: ESPACO_ENTRE_ICONES,
      marginBottom: 12,
    },
    iconeBotao: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },
    iconeBotaoAtivo: { borderColor: colors.primary, backgroundColor: colors.primary + "22" },

    botao: {
      height: 54,
      borderRadius: 16,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 6,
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
    cardTextos: { flex: 1 },
    cardNome: { fontSize: 16, fontWeight: "700", color: colors.text },
    cardSubtexto: { fontSize: 12.5, color: colors.textSecondary, marginTop: 2 },
    cardExcluir: { padding: 8 },
    secaoCategorias: { marginBottom: 22 },
    // Folga em volta dos chips para o "pop" de 10% não ser cortado pela rolagem
    chipLista: { gap: 8, paddingVertical: 4, paddingHorizontal: 4 },
chip: {
  flexDirection: "row",
  alignItems: "center",
  gap: 6,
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
    vazioTitulo: { marginTop: 15, fontSize: 18, fontWeight: "700", color: colors.text },
    vazioTexto: { marginTop: 5, color: colors.textSecondary, textAlign: "center", paddingHorizontal: 30 },
  });
}