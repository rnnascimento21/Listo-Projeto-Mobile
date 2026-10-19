import type { IconeCategoria } from "../utils/categorias";

export type PapelNaLista = "Administrador" | "Membro";

export type Lista = {
  id: string;
  nome: string;
  // Ícone da categoria da pasta (ex: "airplane" para Viagem)
  icone: IconeCategoria;
  // Código único para convidar outras pessoas (gerado pelo backend)
  codigoCompartilhamento?: string;
  // Papel do usuário logado nesta pasta: o administrador pode excluí-la e remover participantes
  papel: PapelNaLista;
  totalMembros: number;
};

// Participante de uma pasta, com quantos itens adicionou e concluiu.
export type Membro = {
  id: number;
  nome: string;
  papel: PapelNaLista;
  adicionados: number;
  comprados: number;
};
