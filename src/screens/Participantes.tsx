import React, { useState } from "react";
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Lista } from "../types";
import { useTheme } from "../theme/ThemeContext";

type Participante = {
  id: string;
  nome: string;
  permissao:
    | "Administrador"
    | "Editor"
    | "Visualizador";
};

const PARTICIPANTES_INICIAIS: Participante[] = [
  {
    id: "1",
    nome: "Ana",
    permissao: "Administrador",
  },
  {
    id: "2",
    nome: "Bruno",
    permissao: "Editor",
  },
  {
    id: "3",
    nome: "Carol",
    permissao: "Visualizador",
  },
];

type Props = {
  lista: Lista;
  onVoltar: () => void;
};

export default function Participantes({
  lista,
  onVoltar,
}: Props) {
  const { colors } = useTheme();

  const [participantes, setParticipantes] = useState(
    PARTICIPANTES_INICIAIS
  );

  function removerParticipante(id: string) {
    Alert.alert(
      "Remover participante",
      "Deseja remover este participante da lista?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Remover",
          style: "destructive",
          onPress: () => {
            setParticipantes((listaAtual) =>
              listaAtual.filter(
                (participante) => participante.id !== id
              )
            );
          },
        },
      ]
    );
  }

  function alterarPermissao(participante: Participante) {
    let novaPermissao: Participante["permissao"];

    if (participante.permissao === "Administrador") {
      novaPermissao = "Editor";
    } else if (participante.permissao === "Editor") {
      novaPermissao = "Visualizador";
    } else {
      novaPermissao = "Administrador";
    }

    setParticipantes((listaAtual) =>
      listaAtual.map((item) =>
        item.id === participante.id
          ? {
              ...item,
              permissao: novaPermissao,
            }
          : item
      )
    );
  }

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={onVoltar}>
          <Text style={[styles.voltar, { color: colors.primary }]}>
            ← Voltar
          </Text>
        </TouchableOpacity>

        <Text style={[styles.titulo, { color: colors.text }]}>
          Participantes
        </Text>

        <View style={{ width: 60 }} />
      </View>

      <View style={styles.info}>
        <Text style={[styles.nomeLista, { color: colors.text }]}>
          {lista.emoji} {lista.nome}
        </Text>

        <Text
          style={[
            styles.descricao,
            { color: colors.textSecondary },
          ]}
        >
          Gerencie quem pode acessar esta lista.
        </Text>
      </View>

      <FlatList
        data={participantes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          <Text
            style={[
              styles.vazio,
              { color: colors.textSecondary },
            ]}
          >
            Nenhum participante.
          </Text>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.background },
            ]}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>
                {item.nome.charAt(0)}
              </Text>
            </View>

            <View style={styles.dados}>
              <Text
                style={[
                  styles.nome,
                  { color: colors.text },
                ]}
              >
                {item.nome}
              </Text>

              <TouchableOpacity
                onPress={() => alterarPermissao(item)}
              >
                <Text
                  style={[
                    styles.permissao,
                    { color: colors.primary },
                  ]}
                >
                  {item.permissao} ↻
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => removerParticipante(item.id)}
            >
              <Text style={styles.remover}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },

  voltar: {
    fontSize: 16,
    fontWeight: "600",
  },

  titulo: {
    fontSize: 20,
    fontWeight: "700",
  },

  info: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },

  nomeLista: {
    fontSize: 20,
    fontWeight: "700",
  },

  descricao: {
    marginTop: 6,
    fontSize: 14,
  },

  lista: {
    padding: 20,
  },

  card: {
    minHeight: 76,
    borderRadius: 14,
    marginBottom: 12,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#999999",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarTexto: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  dados: {
    flex: 1,
    marginLeft: 14,
  },

  nome: {
    fontSize: 17,
    fontWeight: "700",
  },

  permissao: {
    fontSize: 14,
    marginTop: 5,
  },

  remover: {
    fontSize: 20,
    padding: 8,
  },

  vazio: {
    textAlign: "center",
    marginTop: 40,
  },
});