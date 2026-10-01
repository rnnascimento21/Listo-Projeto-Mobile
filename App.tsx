import { useState, useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import CompartilharLista from "./src/screens/CompartilharLista";
import Participantes from "./src/screens/Participantes";

import Login from "./src/screens/Login";
import Cadastro from "./src/screens/Cadastro";
import Listas from "./src/screens/listas";
import ItensDaLista from "./src/screens/ItensDaLista";
import Perfil from "./src/screens/Perfil";
import Configuracoes from "./src/screens/Configuracoes";

import { ThemeProvider, useTheme } from "./src/theme/ThemeContext";

import type { Usuario, Item, Lista } from "./src/types";

import {
  carregarListas,
  carregarItens,
  salvarListas,
  salvarItens,
} from "./src/types/storage";

type Tela =
  | "login"
  | "cadastro"
  | "listas"
  | "itensDaLista"
  | "perfil"
  | "configuracoes"
  | "compartilharLista"
  | "participantes";


function ConteudoDoApp() {
  const { tema } = useTheme();

  const [tela, setTela] = useState<Tela>("login");
  const [usuarioLogado, setUsuarioLogado] = useState<Usuario | null>(null);

  const [listas, setListas] = useState<Lista[]>([]);
  const [itens, setItens] = useState<Item[]>([]);
  const [listaAtivaId, setListaAtivaId] = useState<string | null>(null);

  const [carregando, setCarregando] = useState(false);

  // Carrega os dados salvos assim que o usuário loga.
  useEffect(() => {
    if (!usuarioLogado) return;

    setCarregando(true);

    Promise.all([
      carregarListas(usuarioLogado.id),
      carregarItens(usuarioLogado.id),
    ])
      .then(([listasSalvas, itensSalvos]) => {
        setListas(listasSalvas);
        setItens(itensSalvos);
      })
      .finally(() => {
        setCarregando(false);
      });
  }, [usuarioLogado]);

  // Salva automaticamente as listas.
  useEffect(() => {
    if (usuarioLogado && !carregando) {
      salvarListas(usuarioLogado.id, listas);
    }
  }, [listas, usuarioLogado, carregando]);

  // Salva automaticamente os itens.
  useEffect(() => {
    if (usuarioLogado && !carregando) {
      salvarItens(usuarioLogado.id, itens);
    }
  }, [itens, usuarioLogado, carregando]);

  function sair() {
    setUsuarioLogado(null);
    setListas([]);
    setItens([]);
    setListaAtivaId(null);
    setTela("login");
  }

  function abrirLista(listaId: string) {
    setListaAtivaId(listaId);
    setTela("itensDaLista");
  }

  function abrirCompartilhamento(listald: string){
    setListaAtivaId(listald);
    setTela("compartilharLista");
  }

  function abrirParticipantes(){
    setTela("participantes");
  }

  function excluirLista(listaId: string) {
    setListas((atual) =>
      atual.filter((lista) => lista.id !== listaId)
    );

    setItens((atual) =>
      atual.filter((item) => item.listaId !== listaId)
    );
  }

  const barraDeStatus = (
    <StatusBar
      style={tema === "escuro" ? "light" : "dark"}
    />
  );

  // CADASTRO
  if (tela === "cadastro") {
    return (
      <>
        {barraDeStatus}

        <Cadastro
          onLogin={() => setTela("login")}
        />
      </>
    );
  }

  // PERFIL
  if (tela === "perfil" && usuarioLogado) {
    return (
      <>
        {barraDeStatus}

        <Perfil
          usuario={usuarioLogado}
          onVoltar={() => setTela("listas")}
        />
      </>
    );
  }

  // CONFIGURAÇÕES
  if (tela === "configuracoes") {
    return (
      <>
        {barraDeStatus}

        <Configuracoes
          onVoltar={() => setTela("listas")}
        />
      </>
    );
  }

  // ITENS DA LISTA
  if (tela === "itensDaLista" && usuarioLogado) {
    const listaAtiva = listas.find(
      (lista) => lista.id === listaAtivaId
    );

    if (!listaAtiva) {
      setTela("listas");
      return null;
    }

    return (
      <>
        {barraDeStatus}

        <ItensDaLista
          lista={listaAtiva}
          itens={itens}
          setItens={setItens}
          onVoltar={() => setTela("listas")}
        />
      </>
    );
  }

  // LISTAS
  if (tela === "listas" && usuarioLogado) {
    return (
      <>
        {barraDeStatus}

        <Listas
          usuario={usuarioLogado}
          listas={listas}
          itens={itens}
          setListas={setListas}
          onAbrirLista={abrirLista}
          onExcluirLista={excluirLista}
          onAbrirPerfil={() => setTela("perfil")}
          onAbrirConfiguracoes={() =>
            setTela("configuracoes")
          }
          onCompartilhar={abrirCompartilhamento}
          onSair={sair}
        />
      </>
    );
  }

  //compartilharListas
  if (tela === "compartilharLista" && usuarioLogado) {
  const listaAtiva = listas.find(
    (lista) => lista.id === listaAtivaId
  );

  if (!listaAtiva) {
    setTela("listas");
    return null;
  }

  return (
    <CompartilharLista
      lista={listaAtiva}
      onVoltar={() => setTela("listas")}
      onGerenciarParticipantes={() =>
        setTela("participantes")
      }
    />
  );
}

   //participantes
   if (tela === "participantes" && usuarioLogado) {
  const listaAtiva = listas.find(
    (lista) => lista.id === listaAtivaId
  );

  if (!listaAtiva) {
    setTela("listas");
    return null;
  }

  return (
    <Participantes
      lista={listaAtiva}
      onVoltar={() => setTela("compartilharLista")}
    />
  );
}

  // LOGIN
  return (
    <>
      {barraDeStatus}

      <Login
        onCadastro={() => setTela("cadastro")}
        onLoginSuccess={(usuario) => {
          setUsuarioLogado(usuario);
          setTela("listas");
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ConteudoDoApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}