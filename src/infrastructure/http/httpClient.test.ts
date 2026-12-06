import { describe, expect, it, vi } from 'vitest';
import { DataUnavailableError, NotFoundError, UnexpectedResponseError } from '../../application/errors.ts';
import { createHttpClient } from './httpClient.ts';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const client = (fetchFn: typeof fetch, timeoutMs = 1000) =>
  createHttpClient({ baseUrl: 'http://api.example', fetchFn, timeoutMs });

describe('cliente HTTP', () => {
  it('lê o JSON e não envia cabeçalhos próprios (sem verificação prévia do CORS)', async () => {
    const fetchFn = vi.fn<typeof fetch>(() => Promise.resolve(json(200, { ok: 1 })));
    await expect(client(fetchFn).getJson('/v1/meta')).resolves.toEqual({ ok: 1 });
    const [url, init] = fetchFn.mock.calls[0] ?? [];
    expect(url).toBe('http://api.example/v1/meta');
    expect(init?.headers).toBeUndefined();
  });

  it('404 vira NotFoundError com a mensagem da API', async () => {
    const body = { error: { code: 'municipality_not_found', message: 'Não achamos esse município.' } };
    const fetchFn = vi.fn<typeof fetch>(() => Promise.resolve(json(404, body)));
    await expect(client(fetchFn).getJson('/v1/municipalities/1234567')).rejects.toEqual(
      new NotFoundError('Não achamos esse município.'),
    );
  });

  it('503 e erro de rede viram DataUnavailableError', async () => {
    const down = vi.fn<typeof fetch>(() => Promise.resolve(json(503, { error: { code: 'data_unavailable', message: 'x' } })));
    await expect(client(down).getJson('/v1/state')).rejects.toBeInstanceOf(DataUnavailableError);
    const offline = vi.fn<typeof fetch>(() => Promise.reject(new TypeError('Failed to fetch')));
    await expect(client(offline).getJson('/v1/state')).rejects.toBeInstanceOf(DataUnavailableError);
  });

  it('outros erros guardam o código', async () => {
    const fetchFn = vi.fn<typeof fetch>(() => Promise.resolve(json(422, { error: { code: 'invalid_municipality_code', message: 'm' } })));
    const error: unknown = await client(fetchFn).getJson('/v1/municipalities/x').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(UnexpectedResponseError);
    expect(error).toMatchObject({ status: 422, code: 'invalid_municipality_code' });
  });

  it('corpo que não é JSON conta como indisponível', async () => {
    const fetchFn = vi.fn<typeof fetch>(() => Promise.resolve(new Response('<html>', { status: 200 })));
    await expect(client(fetchFn).getJson('/v1/meta')).rejects.toBeInstanceOf(DataUnavailableError);
  });

  it('desiste depois do tempo-limite', async () => {
    const hang = vi.fn<typeof fetch>(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => { reject(new DOMException('aborted', 'AbortError')); });
        }),
    );
    await expect(client(hang, 20).getJson('/v1/meta')).rejects.toBeInstanceOf(DataUnavailableError);
  });

  it('cancelamento pelo chamador é repassado como está', async () => {
    const controller = new AbortController();
    const hang = vi.fn<typeof fetch>(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => { reject(new DOMException('aborted', 'AbortError')); });
        }),
    );
    const pending = client(hang).getJson('/v1/meta', controller.signal);
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
});
