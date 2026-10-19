import { router } from "expo-router";

import Login from "../../screens/Login";
import { useSessao } from "../../context/SessaoContext";

export default function LoginRoute() {
  const { entrar } = useSessao();

  return (
    <Login
      onCadastro={() => router.push("/cadastro")}
      onLoginSuccess={entrar}
    />
  );
}
