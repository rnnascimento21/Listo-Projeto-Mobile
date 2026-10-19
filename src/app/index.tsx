import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";

import Abertura from "../screens/Abertura";
import { useSessao } from "../context/SessaoContext";

// Tela de abertura com o GIF. Ao terminar, vai para as pastas se o login
// estiver salvo no celular, ou para o login se não estiver.
export default function Index() {
  const { usuario, restaurando } = useSessao();
  const [aberturaTerminou, setAberturaTerminou] = useState(false);

  const aoTerminar = useCallback(() => setAberturaTerminou(true), []);

  useEffect(() => {
    if (aberturaTerminou && !restaurando) {
      router.replace(usuario ? "/listas" : "/login");
    }
  }, [aberturaTerminou, restaurando, usuario]);

  return <Abertura onFim={aoTerminar} />;
}
