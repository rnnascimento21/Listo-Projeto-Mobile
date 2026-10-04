import { useState } from "react";
import {
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { Item, Lista } from "../types";
import { ItemCard } from "../components/ItemCard";
import { SearchBar } from "../components/SearchBar";
import { ItemFilter } from "../components/ItemFilter";
import { SeletorData } from "./SeletorData";
import { useItens } from "../hooks/useItens";
import {
  formatarMoeda,
  mascararValor,
  valorDoTexto,
} from "../utils/moeda";

import { useTheme } from "../theme/ThemeContext";
import type { ThemeColors } from "../theme/colors";

type ItensDaListaProps = {
  lista: Lista;
  itens: Item[];
  setItens: React.Dispatch<
    React.SetStateAction<Item[]>
  >;
  onVoltar: () => void;
};

export default function ItensDaLista({
  lista,
  itens,
  setItens,
  onVoltar,
}: ItensDaListaProps) {
  const { colors } = useTheme();

  const styles = criarStyles(colors);

  const [nome, setNome] = useState("");
  const [valor, setValor] = useState("");

  const [dataSelecionada, setDataSelecionada] =
    useState<string | undefined>();

  const [seletorVisivel, setSeletorVisivel] =
    useState(false);

  // Lógica de busca, filtro e conclusão fica no Custom Hook
  const {
    busca,
    setBusca,
    filtro,
    setFiltro,
    itensDaLista,
    itensFiltrados,
    alternarConcluido,
  } = useItens(itens, setItens, lista.id);

  // ADICIONAR ITEM
  const adicionarItem = () => {
    if (!nome.trim() || !valor.trim()) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha o nome e o valor do item."
      );

      return;
    }

    const valorNumerico = valorDoTexto(valor);

    if (isNaN(valorNumerico)) {
      Alert.alert(
        "Valor inválido",
        "Digite um valor válido."
      );

      return;
    }

    const novoItem: Item = {
      id: Date.now().toString(),
      nome: nome.trim(),
      valor: valorNumerico,
      foto: "",
      concluido: false,
      listaId: lista.id,
      data: dataSelecionada,
    };

    setItens((atual) => [
      ...atual,
      novoItem,
    ]);

    setNome("");
    setValor("");
    setDataSelecionada(undefined);
  };

  // EXCLUIR ITEM
  const excluirItem = (id: string) => {
    Alert.alert(
      "Excluir item",
      "Tem certeza que deseja excluir este item?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            setItens((atual) =>
              atual.filter(
                (item) => item.id !== id
              )
            );
          },
        },
      ]
    );
  };

  // TOTAL
  const total = itensDaLista.reduce(
    (soma, item) => soma + item.valor,
    0
  );

  // CONCLUÍDOS
  const concluidos = itensDaLista.filter(
    (item) => item.concluido
  ).length;

  return (
    <SafeAreaView style={styles.container}>
      {/* CABEÇALHO */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.voltarBotao}
          onPress={onVoltar}
          accessibilityLabel="Voltar"
        >
          <Ionicons
            name="arrow-back"
            size={18}
            color={colors.text}
          />
        </TouchableOpacity>

        <View style={styles.headerTextos}>
          <Ionicons
            name={lista.icone}
            size={22}
            color={colors.primary}
          />

          <Text
            style={styles.titulo}
            numberOfLines={1}
          >
            {lista.nome}
          </Text>
        </View>

        <View style={styles.resumo}>
          <Text style={styles.resumoNumero}>
            {concluidos}/{itensDaLista.length}
          </Text>
        </View>
      </View>

      {/* RESUMO FINANCEIRO */}
      <View style={styles.resumoFinanceiro}>
        <Text style={styles.totalLabel}>
          Valor total
        </Text>

        <Text
          style={styles.total}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatarMoeda(total)}
        </Text>
      </View>

      {/* FORMULÁRIO */}
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Nome do item"
          placeholderTextColor={
            colors.textSecondary
          }
          selectionColor={colors.primary}
          value={nome}
          onChangeText={setNome}
        />

        <TextInput
          style={styles.input}
          placeholder="Valor aproximado (R$)"
          placeholderTextColor={
            colors.textSecondary
          }
          selectionColor={colors.primary}
          keyboardType="number-pad"
          value={valor}
          onChangeText={(texto) =>
            setValor(mascararValor(texto))
          }
        />

        <TouchableOpacity
          style={styles.dataBotao}
          onPress={() =>
            setSeletorVisivel(true)
          }
        >
          <Ionicons
            name="calendar-outline"
            size={16}
            color={
              dataSelecionada
                ? colors.primary
                : colors.textSecondary
            }
          />
          <Text style={styles.dataBotaoTexto}>
            {dataSelecionada ??
              "Escolher data (opcional)"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botao}
          onPress={adicionarItem}
        >
          <Ionicons
            name="add"
            size={20}
            color={colors.onPrimary}
          />
          <Text style={styles.botaoTexto}>
            Adicionar item
          </Text>
        </TouchableOpacity>
      </View>

      {/* BUSCA E FILTRO */}
      <SearchBar texto={busca} onChangeTexto={setBusca} />
      <ItemFilter filtroAtual={filtro} onSelecionarFiltro={setFiltro} />

      {/* LISTA */}
      <FlatList
        data={itensFiltrados}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <ItemCard
            item={item}
            onToggle={alternarConcluido}
            onExcluir={excluirItem}
          />
        )}
        ListEmptyComponent={
          <View style={styles.vazio}>
            <Ionicons
              name={
                itensDaLista.length === 0
                  ? "clipboard-outline"
                  : "search-outline"
              }
              size={48}
              color={colors.primary}
            />

            <Text style={styles.vazioTitulo}>
              {itensDaLista.length === 0
                ? "Nenhum item ainda"
                : "Nenhum item encontrado"}
            </Text>

            <Text style={styles.vazioTexto}>
              {itensDaLista.length === 0
                ? "Adicione o primeiro item acima."
                : "Tente outra busca ou filtro."}
            </Text>
          </View>
        }
      />

      {/* SELETOR DE DATA */}
      <SeletorData
        visivel={seletorVisivel}
        dataSelecionada={
          dataSelecionada
        }
        onSelecionar={
          setDataSelecionada
        }
        onFechar={() =>
          setSeletorVisivel(false)
        }
      />
    </SafeAreaView>
  );
}

function criarStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 20,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingTop: 20,
      paddingBottom: 20,
      gap: 12,
    },

    voltarBotao: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },

    headerTextos: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },

    titulo: {
      flex: 1,
      fontSize: 20,
      fontWeight: "800",
      color: colors.text,
    },

    resumo: {
      alignItems: "flex-end",
    },

    resumoNumero: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.primary,
    },

    resumoFinanceiro: {
      backgroundColor: colors.primary,
      borderRadius: 20,
      padding: 20,
      marginBottom: 18,
    },

    totalLabel: {
      color: colors.onPrimary,
      opacity: 0.8,
      fontSize: 13,
    },

    total: {
      color: colors.onPrimary,
      fontSize: 28,
      fontWeight: "800",
      marginTop: 4,
    },

    form: {
      marginBottom: 22,
    },

    input: {
      height: 52,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      paddingHorizontal: 16,
      fontSize: 15,
      marginBottom: 10,
      color: colors.text,
    },

    dataBotao: {
      height: 44,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 6,
      marginBottom: 10,
    },

    dataBotaoTexto: {
      color: colors.textSecondary,
      fontSize: 13,
    },

    botao: {
      height: 52,
      backgroundColor: colors.primary,
      borderRadius: 15,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 6,
    },

    botaoTexto: {
      color: colors.onPrimary,
      fontSize: 15,
      fontWeight: "700",
    },

    lista: {
      paddingBottom: 30,
    },

    vazio: {
      alignItems: "center",
      paddingTop: 50,
    },

    vazioTitulo: {
      marginTop: 15,
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
    },

    vazioTexto: {
      marginTop: 6,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
    },
  });
}