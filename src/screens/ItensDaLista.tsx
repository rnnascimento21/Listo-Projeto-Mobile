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

import { Item, Lista } from "../types";
import { ItemCard } from "../components/ItemCard";
import { SeletorData } from "./SeletorData";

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

  const itensDaLista = itens.filter(
    (item) => item.listaId === lista.id
  );

  // ADICIONAR ITEM
  const adicionarItem = () => {
    if (!nome.trim() || !valor.trim()) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha o nome e o valor do item."
      );

      return;
    }

    const valorNumerico = parseFloat(
      valor.replace(",", ".")
    );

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
      foto:
        "https://images.unsplash.com/photo-1542838132-92c53300491e",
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

  // CONCLUIR ITEM
  const alternarConcluido = (id: string) => {
    setItens((atual) =>
      atual.map((item) =>
        item.id === id
          ? {
              ...item,
              concluido: !item.concluido,
            }
          : item
      )
    );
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
        >
          <Text style={styles.voltarIcone}>
            ←
          </Text>
        </TouchableOpacity>

        <View style={styles.headerTextos}>
          <Text style={styles.emoji}>
            {lista.emoji}
          </Text>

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

        <Text style={styles.total}>
          R$ {total.toFixed(2).replace(".", ",")}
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
          value={nome}
          onChangeText={setNome}
        />

        <TextInput
          style={styles.input}
          placeholder="Valor aproximado"
          placeholderTextColor={
            colors.textSecondary
          }
          keyboardType="decimal-pad"
          value={valor}
          onChangeText={setValor}
        />

        <TouchableOpacity
          style={styles.dataBotao}
          onPress={() =>
            setSeletorVisivel(true)
          }
        >
          <Text style={styles.dataBotaoTexto}>
            {dataSelecionada
              ? `📅 ${dataSelecionada}`
              : "📅 Escolher data (opcional)"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botao}
          onPress={adicionarItem}
        >
          <Text style={styles.botaoTexto}>
            + Adicionar item
          </Text>
        </TouchableOpacity>
      </View>

      {/* LISTA */}
      <FlatList
        data={itensDaLista}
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
            <Text style={styles.vazioIcone}>
              📋
            </Text>

            <Text style={styles.vazioTitulo}>
              Nenhum item ainda
            </Text>

            <Text style={styles.vazioTexto}>
              Adicione o primeiro item acima.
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

    voltarIcone: {
      fontSize: 18,
      color: colors.text,
    },

    headerTextos: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },

    emoji: {
      fontSize: 22,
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
      justifyContent: "center",
      alignItems: "center",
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
      justifyContent: "center",
      alignItems: "center",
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

    vazioIcone: {
      fontSize: 45,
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