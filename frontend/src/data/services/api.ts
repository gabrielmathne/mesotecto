// Cliente HTTP unico do front-end. Toda chamada a API passa por aqui.

export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
/** true = fase 1 (json-server); qualquer outro valor = API NestJS real (padrao, inclusive em producao). */
export const USE_MOCK: boolean = import.meta.env.VITE_USE_MOCK === 'true';

const CHAVE_TOKEN = 'sismowatch.token';
/** Disparado quando a API recusa o token (expirado ou conta excluida). */
export const EVENTO_SESSAO_EXPIRADA = 'mesotecto:sessao-expirada';

export const tokenStorage = {
  obter: () => sessionStorage.getItem(CHAVE_TOKEN),
  salvar: (token: string) => sessionStorage.setItem(CHAVE_TOKEN, token),
  limpar: () => sessionStorage.removeItem(CHAVE_TOKEN),
};

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

type Params = Record<string, string | number | boolean | undefined>;

export function montarQuery(params: Params = {}): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : '';
}

export async function request<T>(
  caminho: string,
  { method = 'GET', body, params, signal }: { method?: string; body?: unknown; params?: Params; signal?: AbortSignal } = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStorage.obter();
  if (token && !USE_MOCK) headers.Authorization = `Bearer ${token}`;

  let resp: Response;
  try {
    resp = await fetch(`${API_URL}${caminho}${montarQuery(params)}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError('Nao foi possivel conectar a API. Ela esta rodando?', 0);
  }

  if (!resp.ok) {
    // Token expirado ou conta removida: encerra a sessao local e avisa o AuthProvider
    if (resp.status === 401 && token && !USE_MOCK) {
      tokenStorage.limpar();
      window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
      throw new ApiError('Sua sessão expirou. Entre novamente.', 401);
    }
    let mensagem = `Erro ${resp.status}`;
    try {
      const corpo = await resp.json();
      mensagem = Array.isArray(corpo.message) ? corpo.message.join('; ') : corpo.message ?? mensagem;
    } catch {
      /* resposta sem JSON */
    }
    throw new ApiError(mensagem, resp.status);
  }
  if (resp.status === 204) return undefined as T;
  return resp.json() as Promise<T>;
}
