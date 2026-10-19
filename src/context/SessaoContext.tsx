import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useListas } from "../hooks/useListas";
import { definirToken, requisicao } from "../services/api";
import { apagarSessao, carregarSessao, salvarSessao } from "../repositories/storage";
import type { Sessao, Usuario } from "../types";

type SessaoContextValue = ReturnType<typeof useListas> & {
  usuario: Usuario | null;
  // true enquanto o app lê o login salvo no celular (logo ao abrir)
  restaurando: boolean;
  entrar: (sessao: Sessao) => void;
  sair: () => void;
};

const SessaoContext = createContext<SessaoContextValue | null>(null);

/**
 * Provedor da sessão do app: guarda o usuário logado (e lembra o login
 * entre uma abertura do app e outra) e as pastas/itens dele, que o Custom
 * Hook useListas mantém sincronizados com o servidor.
 */
export function SessaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [restaurando, setRestaurando] = useState(true);

  // Ao abrir o app, recupera o login salvo (se houver).
  useEffect(() => {
    carregarSessao().then((sessao) => {
      if (sessao) {
        definirToken(sessao.token);
        setUsuario(sessao.usuario);
      }
      setRestaurando(false);
    });
  }, []);

  const entrar = useCallback((sessao: Sessao) => {
    definirToken(sessao.token);
    salvarSessao(sessao);
    setUsuario(sessao.usuario);
  }, []);

  // Limpa o login do celular. "avisarServidor" é false quando o token já expirou.
  const encerrar = useCallback((avisarServidor: boolean) => {
    if (avisarServidor) {
      requisicao("/auth/sair", { metodo: "POST" }).catch(() => {});
    }
    definirToken(null);
    apagarSessao();
    setUsuario(null);
  }, []);

  const sair = useCallback(() => encerrar(true), [encerrar]);
  const aoSessaoExpirar = useCallback(() => encerrar(false), [encerrar]);

  const dados = useListas(usuario, aoSessaoExpirar);

  const valor: SessaoContextValue = {
    ...dados,
    usuario,
    restaurando,
    entrar,
    sair,
  };

  return (
    <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>
  );
}

/**
 * Hook para ler o usuário logado e as listas dentro de qualquer tela.
 * Precisa estar dentro de um <SessaoProvider> (o src/app/_layout.tsx já garante isso).
 */
export function useSessao() {
  const contexto = useContext(SessaoContext);

  if (!contexto) {
    throw new Error("useSessao precisa ser usado dentro de um SessaoProvider");
  }

  return contexto;
}
