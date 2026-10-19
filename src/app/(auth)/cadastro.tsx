import { router } from "expo-router";

import Cadastro from "../../screens/Cadastro";

export default function CadastroRoute() {
  return <Cadastro onLogin={() => router.replace("/login")} />;
}
