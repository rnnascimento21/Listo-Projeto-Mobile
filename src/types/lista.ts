import type { IconeCategoria } from "../utils/categorias";

export type Lista = {
  id: string;
  nome: string;
  // Ícone da categoria da pasta (ex: "airplane" para Viagem)
  icone: IconeCategoria;
  codigoCompartilhamento?: string;
};
