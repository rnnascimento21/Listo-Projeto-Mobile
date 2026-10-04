import { useEffect, useState } from "react";

import type { Item, Lista, Usuario } from "../types";
import {
  carregarListas,
  carregarItens,
  salvarListas,
  salvarItens,
} from "../types/storage";

// Custom Hook: guarda as listas e os itens do usuário logado,
// carregando do armazenamento no login e salvando a cada alteração.
export function useListas(usuario: Usuario | null) {
  const [listas, setListas] = useState<Lista[]>([]);
  const [itens, setItens] = useState<Item[]>([]);

  // Id do usuário cujos dados já foram carregados.
  // Enquanto não carregar, nada é salvo (evita gravar listas vazias por cima das salvas).
  const [carregadoPara, setCarregadoPara] = useState<number | null>(null);

  const usuarioId = usuario?.id ?? null;

  // Carrega os dados quando o usuário muda (login/logout).
  useEffect(() => {
    setListas([]);
    setItens([]);
    setCarregadoPara(null);

    if (usuarioId === null) return;

    let cancelado = false;

    Promise.all([carregarListas(usuarioId), carregarItens(usuarioId)]).then(
      ([listasSalvas, itensSalvos]) => {
        if (cancelado) return;

        setListas(listasSalvas);
        setItens(itensSalvos);
        setCarregadoPara(usuarioId);
      }
    );

    return () => {
      cancelado = true;
    };
  }, [usuarioId]);

  const podeSalvar = usuarioId !== null && carregadoPara === usuarioId;

  // Salva automaticamente as listas.
  useEffect(() => {
    if (podeSalvar && usuarioId !== null) {
      salvarListas(usuarioId, listas);
    }
  }, [listas, podeSalvar, usuarioId]);

  // Salva automaticamente os itens.
  useEffect(() => {
    if (podeSalvar && usuarioId !== null) {
      salvarItens(usuarioId, itens);
    }
  }, [itens, podeSalvar, usuarioId]);

  // Exclui a lista e todos os itens dela.
  const excluirLista = (listaId: string) => {
    setListas((atual) => atual.filter((lista) => lista.id !== listaId));
    setItens((atual) => atual.filter((item) => item.listaId !== listaId));
  };

  return {
    listas,
    setListas,
    itens,
    setItens,
    carregando: usuarioId !== null && !podeSalvar,
    excluirLista,
  };
}
