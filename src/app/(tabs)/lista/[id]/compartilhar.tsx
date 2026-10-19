import { Redirect, router } from "expo-router";

import CompartilharLista from "../../../../screens/CompartilharLista";
import { useListaDaRota } from "../../../../hooks/useListaDaRota";

export default function CompartilharListaRoute() {
  const { lista, perdida } = useListaDaRota();

  if (perdida) return <Redirect href="/listas" />;
  if (!lista) return null;

  return (
    <CompartilharLista
      lista={lista}
      onVoltar={() => router.back()}
      onGerenciarParticipantes={() =>
        router.push(`/lista/${lista.id}/participantes`)
      }
    />
  );
}
