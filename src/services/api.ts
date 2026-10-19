import Constants from "expo-constants";
import { Platform } from "react-native";

/**
 * Descobre o IP do computador que está rodando "npx expo start", lendo o
 * mesmo endereço que o app já usou para baixar o bundle JS do Metro.
 * Funciona tanto no emulador quanto num celular físico conectado pelo
 * Expo Go na mesma rede Wi-Fi — nesses casos não existe "localhost" que
 * aponte pro computador, então sem isso a chamada à API falharia.
 */
function descobrirHostDoMetro(): string | null {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as any).expoGoConfig?.debuggerHost ??
    null;

  if (!hostUri) {
    return null;
  }

  return hostUri.split(":")[0];
}

const hostDoMetro = descobrirHostDoMetro();

/**
 * Endereço base da API (backend/server.js).
 *
 * Ordem de resolução:
 * 1. Mesmo IP do Metro (cobre celular físico e emulador rodando via
 *    "expo start").
 * 2. Fallback por plataforma, usado em builds sem Metro (ex: app já
 *    empacotado): "10.0.2.2" é o apelido que o emulador Android usa
 *    para chegar até a máquina host; "localhost" cobre simulador iOS e
 *    Web.
 */
export const API_URL = hostDoMetro
  ? `http://${hostDoMetro}:3000`
  : Platform.select({
      android: "http://10.0.2.2:3000",
      default: "http://localhost:3000",
    });

// Token da sessão atual, enviado em todas as requisições (definido no login).
let tokenAtual: string | null = null;

export function definirToken(token: string | null) {
  tokenAtual = token;
}

// Erro devolvido pelo backend, com o status HTTP (ex: 401 = sessão expirada).
export class ErroApi extends Error {
  constructor(
    mensagem: string,
    public status: number
  ) {
    super(mensagem);
  }
}

/**
 * Faz uma chamada à API já com o token e o JSON configurados.
 * Lança ErroApi com a mensagem do backend quando a resposta não é OK,
 * ou ErroApi com status 0 quando não dá para falar com o servidor.
 */
export async function requisicao<T = any>(
  caminho: string,
  opcoes: { metodo?: "GET" | "POST" | "PUT" | "DELETE"; corpo?: unknown } = {}
): Promise<T> {
  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: opcoes.metodo ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(tokenAtual ? { Authorization: `Bearer ${tokenAtual}` } : {}),
      },
      body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
    });
  } catch {
    throw new ErroApi("Não foi possível conectar ao servidor.", 0);
  }

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new ErroApi(dados.erro || "Algo deu errado. Tente novamente.", resposta.status);
  }

  return dados;
}
