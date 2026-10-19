export type Usuario = {
  id: number;
  nome: string;
  email: string;
};

// O que o app guarda depois do login: o usuário e o token enviado ao backend.
export type Sessao = {
  usuario: Usuario;
  token: string;
};
