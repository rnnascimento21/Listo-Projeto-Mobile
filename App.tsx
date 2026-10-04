import { useState, useEffect, useCallback } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import Abertura from "./src/screens/Abertura";
import Login from "./src/screens/Login";
import Cadastro from "./src/screens/Cadastro";
import Listas from "./src/screens/listas";
import ItensDaLista from "./src/screens/ItensDaLista";
import Perfil from "./src/screens/Perfil";
import Configuracoes from "./src/screens/Configuracoes";
import CompartilharLista from "./src/screens/CompartilharLista";
import Participantes from "./src/screens/Participantes";

import { ThemeProvider, useTheme } from "./src/theme/ThemeContext";
import { useListas } from "./src/hooks/useListas";

import type { Usuario } from "./src/types";

type Tela =
  | "abertura"
  | "login"
  | "cadastro"
  | "listas"
  | "itensDaLista"
  | "perfil"
  | "configuracoes"
  | "compartilharLista"
  | "participantes";

// Telas que só funcionam com uma lista aberta.
const TELAS_COM_LISTA: Tela[] = [
  "itensDaLista",
  "compartilharLista",
  "participantes",
];

function ConteudoDoApp() {
  const { tema } = useTheme();

  const [tela, setTela] = useState<Tela>("abertura");
  const [usuarioLogado, setUsuarioLogado] = useState<Usuario | null>(null);
  const [listaAtivaId, setListaAtivaId] = useState<string | null>(null);

  // Dados (listas e itens) e salvamento ficam no Custom Hook
  const { listas, setListas, itens, setItens, carregando, excluirLista } =
    useListas(usuarioLogado);

  const listaAtiva = listas.find((lista) => lista.id === listaAtivaId);

  // Se a lista aberta deixar de existir, volta para as listas.
  useEffect(() => {
    if (TELAS_COM_LISTA.includes(tela) && !carregando && !listaAtiva) {
      setTela("listas");
    }
  }, [tela, carregando, listaAtiva]);

  function sair() {
    setUsuarioLogado(null);
    setListaAtivaId(null);
    setTela("login");
  }

  function abrirLista(listaId: string) {
    setListaAtivaId(listaId);
    setTela("itensDaLista");
  }

  function abrirCompartilhamento(listaId: string) {
    setListaAtivaId(listaId);
    setTela("compartilharLista");
  }

  const irParaLogin = useCallback(() => setTela("login"), []);

  function renderizarTela() {
    // Tela de abertura com o GIF; ao terminar, vai para o login.
    if (tela === "abertura") {
      return <Abertura onFim={irParaLogin} />;
    }

    if (tela === "cadastro") {
      return <Cadastro onLogin={() => setTela("login")} />;
    }

    // Sem usuário logado, só existe o login.
    if (!usuarioLogado) {
      return (
        <Login
          onCadastro={() => setTela("cadastro")}
          onLoginSuccess={(usuario) => {
            setUsuarioLogado(usuario);
            setTela("listas");
          }}
        />
      );
    }

    switch (tela) {
      case "perfil":
        return (
          <Perfil usuario={usuarioLogado} onVoltar={() => setTela("listas")} />
        );

      case "configuracoes":
        return <Configuracoes onVoltar={() => setTela("listas")} />;

      case "itensDaLista":
        return listaAtiva ? (
          <ItensDaLista
            lista={listaAtiva}
            itens={itens}
            setItens={setItens}
            onVoltar={() => setTela("listas")}
          />
        ) : null;

      case "compartilharLista":
        return listaAtiva ? (
          <CompartilharLista
            lista={listaAtiva}
            onVoltar={() => setTela("listas")}
            onGerenciarParticipantes={() => setTela("participantes")}
          />
        ) : null;

      case "participantes":
        return listaAtiva ? (
          <Participantes
            lista={listaAtiva}
            onVoltar={() => setTela("compartilharLista")}
          />
        ) : null;

      default:
        return (
          <Listas
            usuario={usuarioLogado}
            listas={listas}
            itens={itens}
            setListas={setListas}
            onAbrirLista={abrirLista}
            onExcluirLista={excluirLista}
            onAbrirPerfil={() => setTela("perfil")}
            onAbrirConfiguracoes={() => setTela("configuracoes")}
            onCompartilhar={abrirCompartilhamento}
            onSair={sair}
          />
        );
    }
  }

  return (
    <>
      <StatusBar
        style={tema === "escuro" || tela === "abertura" ? "light" : "dark"}
      />
      {renderizarTela()}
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
