import { Stack, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ThemeProvider, useTheme } from "../context/ThemeContext";
import { SessaoProvider } from "../context/SessaoContext";

function Navegacao() {
  const { tema } = useTheme();
  // "/" é a tela de abertura, que tem fundo roxo.
  const naAbertura = usePathname() === "/";

  return (
    <>
      <StatusBar style={tema === "escuro" || naAbertura ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

/**
 * Layout raiz do expo-router: envolve todas as telas com os provedores
 * (gestos de arrastar, área segura, tema e sessão) e usa uma pilha (Stack)
 * sem cabeçalho.
 */
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <SessaoProvider>
            <Navegacao />
          </SessaoProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
