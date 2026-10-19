import { Redirect, router } from "expo-router";

import Participantes from "../../../../screens/Participantes";
import { useSessao } from "../../../../context/SessaoContext";
import { useListaDaRota } from "../../../../hooks/useListaDaRota";

export default function ParticipantesRoute() {
  const { usuario } = useSessao();
  const { lista, perdida } = useListaDaRota();

  if (perdida) return <Redirect href="/listas" />;
  if (!lista || !usuario) return null;

  return (
    <Participantes
      lista={lista}
      usuarioId={usuario.id}
      onVoltar={() => router.back()}
    />
  );
}
