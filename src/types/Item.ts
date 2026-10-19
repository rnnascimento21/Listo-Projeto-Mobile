export type Item = {
  id: string;
  nome: string;
  valor: number;
  foto: string;
  concluido: boolean;
  listaId: string;
  data?: string; // formato "YYYY-MM-DD", opcional
  criadoPor?: string; // nome de quem adicionou
  criadoEm?: string; // data/hora ISO
  concluidoPor?: string; // nome de quem marcou como concluído
  concluidoEm?: string; // data/hora ISO (usada no Histórico)
};
