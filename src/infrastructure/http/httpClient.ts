import { DataUnavailableError, NotFoundError, UnexpectedResponseError } from '../../application/errors.ts';

export interface HttpClient {
  getJson<T>(path: string, signal?: AbortSignal): Promise<T>;
}

export interface HttpClientOptions {
  readonly baseUrl: string;
  readonly fetchFn?: typeof fetch;
  readonly timeoutMs?: number;
}

const UNAVAILABLE = 'Não conseguimos carregar os dados agora.';

interface ErrorBody {
  readonly code: string;
  readonly message: string;
}

async function readErrorBody(response: Response): Promise<ErrorBody | null> {
  try {
    const body = (await response.json()) as { error?: Partial<ErrorBody> };
    const { code, message } = body.error ?? {};
    return typeof code === 'string' && typeof message === 'string' ? { code, message } : null;
  } catch {
    return null;
  }
}

/** Liga o cancelamento do chamador a um tempo-limite próprio. */
function withTimeout(timeoutMs: number, signal?: AbortSignal) {
  const controller = new AbortController();
  const timer = setTimeout(() => { controller.abort(); }, timeoutMs);
  const forward = () => { controller.abort(); };
  signal?.addEventListener('abort', forward, { once: true });
  const release = () => {
    clearTimeout(timer);
    signal?.removeEventListener('abort', forward);
  };
  return { signal: controller.signal, release };
}

/**
 * `fetch` só de leitura, sem cabeçalhos próprios (assim o navegador não faz a verificação
 * prévia do CORS). Erros viram os tipos da aplicação; o cancelamento do chamador passa como está.
 */
export function createHttpClient({ baseUrl, fetchFn = fetch, timeoutMs = 10_000 }: HttpClientOptions): HttpClient {
  const doFetch = fetchFn.bind(globalThis);
  return {
    async getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
      const limit = withTimeout(timeoutMs, signal);
      try {
        let response: Response;
        try {
          response = await doFetch(`${baseUrl}${path}`, { signal: limit.signal });
        } catch (error) {
          if (signal?.aborted) throw error;
          throw new DataUnavailableError(UNAVAILABLE, { cause: error });
        }
        if (response.ok) {
          try {
            return (await response.json()) as T;
          } catch (error) {
            throw new DataUnavailableError(UNAVAILABLE, { cause: error });
          }
        }
        const body = await readErrorBody(response);
        const message = body?.message ?? `A API respondeu ${response.status}.`;
        if (response.status === 404) throw new NotFoundError(message);
        if (response.status >= 500) throw new DataUnavailableError(message);
        throw new UnexpectedResponseError(response.status, body?.code ?? 'http_error', message);
      } finally {
        limit.release();
      }
    },
  };
}
