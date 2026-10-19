import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { darkColors, lightColors, type ThemeColors } from "../constants/colors";

export type TemaNome = "claro" | "escuro";

type ThemeContextValue = {
  tema: TemaNome;
  colors: ThemeColors;
  alternarTema: () => void;
  // Degradê roxo do fundo da tela de pastas (pode ser desligado nas Configurações)
  degradeAtivo: boolean;
  alternarDegrade: () => void;
};

const CHAVE_STORAGE = "@listo/tema";
const CHAVE_DEGRADE = "@listo/degrade";

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Provedor do tema claro/escuro do app.
 *
 * Guarda qual tema está ativo, expõe a paleta de cores correspondente
 * (veja src/constants/colors.ts) e lembra a escolha do usuário entre uma
 * abertura do app e outra, usando AsyncStorage (o "localStorage" do
 * React Native).
 *
 * O app sempre abre no tema claro primeiro (valor inicial do useState)
 * e, assim que a leitura do AsyncStorage termina, troca para o tema
 * salvo, se houver um.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<TemaNome>("claro");
  const [degradeAtivo, setDegradeAtivo] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE_STORAGE).then((temaSalvo) => {
      if (temaSalvo === "claro" || temaSalvo === "escuro") {
        setTema(temaSalvo);
      }
    });

    AsyncStorage.getItem(CHAVE_DEGRADE).then((degradeSalvo) => {
      if (degradeSalvo === "desativado") {
        setDegradeAtivo(false);
      }
    });
  }, []);

  function alternarDegrade() {
    setDegradeAtivo((atual) => {
      const novo = !atual;
      AsyncStorage.setItem(CHAVE_DEGRADE, novo ? "ativado" : "desativado");
      return novo;
    });
  }

  function alternarTema() {
    setTema((temaAtual) => {
      const novoTema = temaAtual === "claro" ? "escuro" : "claro";
      AsyncStorage.setItem(CHAVE_STORAGE, novoTema);
      return novoTema;
    });
  }

  const valor = useMemo<ThemeContextValue>(
    () => ({
      tema,
      colors: tema === "claro" ? lightColors : darkColors,
      alternarTema,
      degradeAtivo,
      alternarDegrade,
    }),
    [tema, degradeAtivo]
  );

  return (
    <ThemeContext.Provider value={valor}>{children}</ThemeContext.Provider>
  );
}

/**
 * Hook para ler o tema atual dentro de qualquer tela/componente.
 * Precisa estar dentro de um <ThemeProvider> (o src/app/_layout.tsx já garante isso).
 */
export function useTheme() {
  const contexto = useContext(ThemeContext);

  if (!contexto) {
    throw new Error("useTheme precisa ser usado dentro de um ThemeProvider");
  }

  return contexto;
}
