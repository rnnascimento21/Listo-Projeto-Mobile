/**
 * Feriados nacionais vindos da BrasilAPI (API pública, sem chave):
 * GET https://brasilapi.com.br/api/feriados/v1/{ano}
 * Resposta: [{ date: "2026-01-01", name: "Confraternização mundial", type: "national" }, ...]
 */
const BRASIL_API_URL = "https://brasilapi.com.br/api/feriados/v1";

export type Feriado = {
  date: string; // "AAAA-MM-DD", mesmo formato do react-native-calendars
  name: string;
  type: string;
};

// Cache em memória por ano: cada ano é buscado uma vez só por sessão do app.
const cache = new Map<number, Promise<Feriado[]>>();

export function buscarFeriados(ano: number): Promise<Feriado[]> {
  const emCache = cache.get(ano);
  if (emCache) {
    return emCache;
  }

  const promessa = fetch(`${BRASIL_API_URL}/${ano}`)
    .then((resposta) => {
      if (!resposta.ok) {
        throw new Error(`BrasilAPI respondeu ${resposta.status}`);
      }
      return resposta.json() as Promise<Feriado[]>;
    })
    .catch((erro) => {
      // Tira do cache para tentar de novo da próxima vez (ex: sem internet).
      cache.delete(ano);
      throw erro;
    });

  cache.set(ano, promessa);
  return promessa;
}
