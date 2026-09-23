export type Item = {
  id: string;
  nome: string;
  valor: number;
  foto: string;
  concluido: boolean;
  listaId: string;
  data?: string; // formato "YYYY-MM-DD", opcional
};