import Perfil from "../../screens/Perfil";
import { useSessao } from "../../context/SessaoContext";

export default function PerfilRoute() {
  const { usuario, listas, itens, sair } = useSessao();

  if (!usuario) return null;

  return <Perfil usuario={usuario} listas={listas} itens={itens} onSair={sair} />;
}
