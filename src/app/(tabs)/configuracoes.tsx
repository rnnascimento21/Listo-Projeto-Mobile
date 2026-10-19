import Configuracoes from "../../screens/Configuracoes";
import { useSessao } from "../../context/SessaoContext";

export default function ConfiguracoesRoute() {
  const { itens, limparConcluidos } = useSessao();

  return <Configuracoes itens={itens} onLimparConcluidos={limparConcluidos} />;
}
