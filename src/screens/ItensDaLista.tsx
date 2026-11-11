import { useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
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
import { HistoricoLista } from "../components/HistoricoLista";
import { MembrosLista } from "../components/MembrosLista";
import { ModalFormulario } from "../components/ModalFormulario";
import { SeletorData } from "./SeletorData";
import { useItens } from "../hooks/useItens";
import type { CamposDoItem } from "../hooks/useListas";
import {
  formatarMoeda,
  mascararValor,
  valorDoTexto,
} from "../utils/moeda";

import { useTheme } from "../context/ThemeContext";
import type { ThemeColors } from "../constants/colors";

type ItensDaListaProps = {
  lista: Lista;
  itens: Item[];
  usuarioId: number;
  onVoltar: () => void;
  onCompartilhar: () => void;
  onAdicionarItem: (campos: CamposDoItem) => void;
  onEditarItem: (id: string, campos: CamposDoItem) => void;
  onAlternarConcluido: (id: string) => void;
  onExcluirItem: (id: string) => void;
};

type Aba = "lista" | "historico" | "membros";

const ABAS: { chave: Aba; rotulo: string; icone: keyof typeof Ionicons.glyphMap }[] = [
  { chave: "lista", rotulo: "Lista", icone: "list-outline" },
  { chave: "historico", rotulo: "Histórico", icone: "time-outline" },
  { chave: "membros", rotulo: "Membros", icone: "people-outline" },
];

// Valor em número -> texto da máscara (6.5 -> "6,50"), para preencher a edição
function valorParaTexto(valor: number) {
  return mascararValor(String(Math.round(valor * 100)));
}

export default function ItensDaLista({
  lista,
  itens,
  usuarioId,
  onVoltar,
  onCompartilhar,
  onAdicionarItem,
  onEditarItem,
  onAlternarConcluido,
  onExcluirItem,
}: ItensDaListaProps) {
  const { colors } = useTheme();

  const styles = criarStyles(colors);

  const [aba, setAba] = useState<Aba>("lista");
  const [itemEditando, setItemEditando] = useState<Item | null>(null);

  const [nome, setNome] = useState("");
  const [valor, setValor] = useState("");

  const [dataSelecionada, setDataSelecionada] =
    useState<string | undefined>();

  const [seletorVisivel, setSeletorVisivel] =
    useState(false);

  // Lógica de busca e filtro fica no Custom Hook
  const {
    busca,
    setBusca,
    filtro,
    setFiltro,
    itensDaLista,
    itensFiltrados,
  } = useItens(itens, lista.id);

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

    onAdicionarItem({
      nome: nome.trim(),
      valor: valorNumerico,
      data: dataSelecionada,
    });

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
          onPress: () => onExcluirItem(id),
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
      {/* Encolhe a tela quando o teclado abre, para os campos não ficarem atrás dele */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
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

        <TouchableOpacity
          style={styles.voltarBotao}
          onPress={onCompartilhar}
          accessibilityLabel="Compartilhar pasta"
        >
          <Ionicons
            name="share-social-outline"
            size={18}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* ABAS */}
      <View style={styles.abas}>
        {ABAS.map((opcao) => {
          const ativa = aba === opcao.chave;
          return (
            <TouchableOpacity
              key={opcao.chave}
              style={[styles.aba, ativa && styles.abaAtiva]}
              onPress={() => setAba(opcao.chave)}
            >
              <Ionicons
                name={opcao.icone}
                size={18}
                color={ativa ? colors.primary : colors.textSecondary}
              />
              <Text style={[styles.abaTexto, ativa && styles.abaTextoAtivo]}>
                {opcao.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {aba === "historico" && <HistoricoLista itens={itensDaLista} />}

      {aba === "membros" && (
        <MembrosLista lista={lista} usuarioId={usuarioId} />
      )}

      {aba === "lista" && (
      <FlatList
        // Resumo, formulário, busca e filtro rolam junto com os itens. Fixos no
        // topo, o teclado (que no Android edge-to-edge fica por cima da tela)
        // cobria a data e o botão "Adicionar item" sem dar para rolar até eles.
        ListHeaderComponent={
      <>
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
      </>
        }
        keyboardShouldPersistTaps="handled"
        data={itensFiltrados}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <ItemCard
            item={item}
            onToggle={onAlternarConcluido}
            onExcluir={excluirItem}
            onEditar={setItemEditando}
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
        ListFooterComponent={
          itensDaLista.length > 0 ? (
            <Text style={styles.dica}>
              Toque no nome para editar · arraste o item para os lados
            </Text>
          ) : undefined
        }
      />
      )}

      {/* EDIÇÃO DE ITEM */}
      <ModalFormulario
        visivel={itemEditando !== null}
        titulo="Editar item"
        campos={[
          {
            chave: "nome",
            rotulo: "Nome",
            valorInicial: itemEditando?.nome,
          },
          {
            chave: "valor",
            rotulo: "Valor (R$)",
            valorInicial: itemEditando ? valorParaTexto(itemEditando.valor) : "",
            teclado: "number-pad",
            mascara: mascararValor,
          },
        ]}
        rotuloConfirmar="Salvar"
        onConfirmar={(valores) => {
          const novoValor = valorDoTexto(valores.valor);

          if (!valores.nome.trim()) throw new Error("Preencha o nome do item.");
          if (isNaN(novoValor)) throw new Error("Digite um valor válido.");

          if (itemEditando) {
            onEditarItem(itemEditando.id, {
              nome: valores.nome.trim(),
              valor: novoValor,
              data: itemEditando.data,
            });
          }
          setItemEditando(null);
        }}
        onFechar={() => setItemEditando(null)}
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
      </KeyboardAvoidingView>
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

    abas: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 4,
      marginBottom: 16,
    },

    aba: {
      flex: 1,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 6,
      paddingVertical: 10,
      borderRadius: 12,
    },

    abaAtiva: {
      backgroundColor: colors.primary + "1A",
    },

    abaTexto: {
      fontSize: 13.5,
      fontWeight: "600",
      color: colors.textSecondary,
    },

    abaTextoAtivo: {
      color: colors.primary,
      fontWeight: "800",
    },

    dica: {
      textAlign: "center",
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 6,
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