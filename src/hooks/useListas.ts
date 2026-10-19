import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";

import type { Item, Lista, Usuario } from "../types";
import type { IconeCategoria } from "../utils/categorias";
import { ErroApi, requisicao } from "../services/api";
import { apagarDadosLocais, carregarDadosLocais } from "../repositories/storage";

// De quanto em quanto tempo o app busca as mudanças feitas pelos outros participantes.
const INTERVALO_SINCRONIZACAO_MS = 3000;

type DadosDoServidor = { listas: Lista[]; itens: Item[] };

export type CamposDoItem = { nome: string; valor: number; data?: string };

// Id criado no próprio celular, para o item/pasta aparecer na tela antes do servidor responder.
function gerarId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Custom Hook: guarda as pastas e itens do usuário logado e mantém tudo
 * sincronizado com o servidor.
 *
 * - A cada 3 segundos busca GET /dados, então o que um participante muda
 *   aparece para os outros quase na hora (sincronização em tempo real).
 * - Cada ação (criar, editar, concluir...) atualiza a tela na hora
 *   (atualização "otimista") e depois envia para o servidor. Se der erro,
 *   avisa o usuário e recarrega o estado real do servidor.
 * - No primeiro login após a atualização, envia ao servidor as pastas que
 *   a versão anterior do app guardava só no celular.
 */
export function useListas(usuario: Usuario | null, aoSessaoExpirar: () => void) {
  const [listas, setListas] = useState<Lista[]>([]);
  const [itens, setItens] = useState<Item[]>([]);
  const [carregando, setCarregando] = useState(false);

  const usuarioId = usuario?.id ?? null;
  const usuarioIdRef = useRef(usuarioId);
  usuarioIdRef.current = usuarioId;

  const aoExpirarRef = useRef(aoSessaoExpirar);
  aoExpirarRef.current = aoSessaoExpirar;

  // Enquanto uma ação está sendo enviada, a sincronização não sobrescreve a tela
  // (senão o item "piscaria" de volta ao estado antigo).
  const operacoesPendentes = useRef(0);
  const versao = useRef(0);

  const sincronizar = useCallback(async () => {
    const idNoInicio = usuarioIdRef.current;
    const versaoNoInicio = versao.current;

    try {
      const dados = await requisicao<DadosDoServidor>("/dados");

      const aindaValido =
        usuarioIdRef.current === idNoInicio &&
        versao.current === versaoNoInicio &&
        operacoesPendentes.current === 0;

      if (aindaValido) {
        setListas(dados.listas);
        setItens(dados.itens);
      }
    } catch (erro) {
      if (erro instanceof ErroApi && erro.status === 401) {
        aoExpirarRef.current();
      }
      // Sem conexão: mantém o que já está na tela e tenta de novo no próximo ciclo.
    }
  }, []);

  // Ao entrar: importa os dados antigos (se houver), carrega e começa a sincronizar.
  useEffect(() => {
    setListas([]);
    setItens([]);

    if (usuarioId === null) return;

    let cancelado = false;
    setCarregando(true);

    (async () => {
      const locais = await carregarDadosLocais(usuarioId);

      if (locais.listas.length > 0) {
        try {
          await requisicao("/importar", { metodo: "POST", corpo: locais });
          await apagarDadosLocais(usuarioId);
        } catch (erro) {
          console.error("Erro ao importar dados antigos:", erro);
        }
      }

      await sincronizar();
      if (!cancelado) setCarregando(false);
    })();

    const intervalo = setInterval(sincronizar, INTERVALO_SINCRONIZACAO_MS);

    return () => {
      cancelado = true;
      clearInterval(intervalo);
    };
  }, [usuarioId, sincronizar]);

  // Aplica a mudança na tela, envia ao servidor e depois confere com o servidor.
  async function executar(mudarTela: () => void, enviar: () => Promise<unknown>) {
    operacoesPendentes.current++;
    versao.current++;
    mudarTela();

    try {
      await enviar();
    } catch (erro) {
      Alert.alert(
        "Não foi possível salvar",
        erro instanceof Error ? erro.message : "Tente novamente."
      );
    } finally {
      operacoesPendentes.current--;
      versao.current++;
    }

    await sincronizar();
  }

  // ----- Pastas -----

  function criarLista(nome: string, icone: IconeCategoria) {
    const id = gerarId();
    return executar(
      () => setListas((atual) => [...atual, { id, nome, icone, papel: "Administrador", totalMembros: 1 }]),
      () => requisicao("/listas", { metodo: "POST", corpo: { id, nome, icone } })
    );
  }

  function renomearLista(id: string, nome: string) {
    return executar(
      () => setListas((atual) => atual.map((l) => (l.id === id ? { ...l, nome } : l))),
      () => requisicao(`/listas/${id}`, { metodo: "PUT", corpo: { nome } })
    );
  }

  // Administrador: exclui para todos. Membro: só sai da pasta.
  function excluirLista(id: string) {
    return executar(
      () => {
        setListas((atual) => atual.filter((l) => l.id !== id));
        setItens((atual) => atual.filter((i) => i.listaId !== id));
      },
      () => requisicao(`/listas/${id}`, { metodo: "DELETE" })
    );
  }

  // Entra numa pasta pelo código. Lança erro (ex: código inválido) para a tela mostrar.
  async function entrarComCodigo(codigo: string) {
    const { lista } = await requisicao<{ lista: { id: string; nome: string } }>(
      "/listas/entrar",
      { metodo: "POST", corpo: { codigo } }
    );
    await sincronizar();
    return lista;
  }

  // ----- Itens -----

  function adicionarItem(listaId: string, campos: CamposDoItem) {
    const id = gerarId();
    const novoItem: Item = {
      id,
      listaId,
      ...campos,
      foto: "",
      concluido: false,
      criadoPor: usuario?.nome,
      criadoEm: new Date().toISOString(),
    };

    return executar(
      () => setItens((atual) => [...atual, novoItem]),
      () => requisicao(`/listas/${listaId}/itens`, { metodo: "POST", corpo: { id, ...campos } })
    );
  }

  function editarItem(id: string, campos: Partial<CamposDoItem>) {
    return executar(
      () => setItens((atual) => atual.map((i) => (i.id === id ? { ...i, ...campos } : i))),
      () => requisicao(`/itens/${id}`, { metodo: "PUT", corpo: campos })
    );
  }

  function alternarConcluido(id: string) {
    const item = itens.find((i) => i.id === id);
    if (!item) return;

    const concluido = !item.concluido;

    return executar(
      () =>
        setItens((atual) =>
          atual.map((i) =>
            i.id === id
              ? {
                  ...i,
                  concluido,
                  concluidoPor: concluido ? usuario?.nome : undefined,
                  concluidoEm: concluido ? new Date().toISOString() : undefined,
                }
              : i
          )
        ),
      () => requisicao(`/itens/${id}`, { metodo: "PUT", corpo: { concluido } })
    );
  }

  function excluirItem(id: string) {
    return executar(
      () => setItens((atual) => atual.filter((i) => i.id !== id)),
      () => requisicao(`/itens/${id}`, { metodo: "DELETE" })
    );
  }

  // Remove os itens concluídos de todas as pastas.
  function limparConcluidos() {
    return executar(
      () => setItens((atual) => atual.filter((i) => !i.concluido)),
      () => requisicao("/itens/concluidos", { metodo: "DELETE" })
    );
  }

  return {
    listas,
    itens,
    carregando,
    sincronizar,
    criarLista,
    renomearLista,
    excluirLista,
    entrarComCodigo,
    adicionarItem,
    editarItem,
    alternarConcluido,
    excluirItem,
    limparConcluidos,
  };
}
