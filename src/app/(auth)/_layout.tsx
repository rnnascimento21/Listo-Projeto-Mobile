import { Redirect, Stack } from "expo-router";

import { useSessao } from "../../context/SessaoContext";

// Telas de autenticação (login e cadastro). Quem já está logado vai direto para as listas.
export default function AuthLayout() {
  const { usuario } = useSessao();

  if (usuario) {
    return <Redirect href="/listas" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
