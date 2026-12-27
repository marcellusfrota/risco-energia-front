// Navegador de mentira para os testes do sw.js: rede, cópias guardadas e eventos. Só o que o arquivo usa.
export const ORIGIN = 'https://luzometro.com.br';

const pathOf = (input) => new URL(typeof input === 'string' ? input : input.url, ORIGIN).pathname;

function fakeStore(network) {
  const entries = new Map();
  return {
    entries,
    addAll: async (paths) => {
      const responses = await Promise.all(paths.map((path) => network(path)));
      if (responses.some((response) => !response.ok)) throw new TypeError('Resposta com erro');
      paths.forEach((path, index) => entries.set(path, responses[index]));
    },
    put: async (path, response) => { entries.set(path, response); },
    match: async (path) => entries.get(path)?.clone(),
  };
}

/** `network(caminho, opções)` devolve uma Response, falha ou nunca responde. `stores` sobrevive de uma versão a outra. */
export function fakeScope(network, stores = new Map()) {
  const listeners = new Map();
  const seen = { skipWaiting: 0, unregister: 0, requests: [] };
  const fetchFn = async (input, options) => {
    seen.requests.push([pathOf(input), options?.cache]);
    return network(pathOf(input), options);
  };
  const caches = {
    open: async (name) => {
      if (!stores.has(name)) stores.set(name, fakeStore(fetchFn));
      return stores.get(name);
    },
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
  };
  const self = {
    location: { origin: ORIGIN },
    addEventListener: (type, listener) => { listeners.set(type, listener); },
    skipWaiting: async () => { seen.skipWaiting += 1; },
    registration: { unregister: async () => { seen.unregister += 1; } },
  };
  return {
    seen,
    stores,
    run: (code) => { new Function('self', 'caches', 'fetch', code)(self, caches, fetchFn); },
    /** Dispara `install` ou `activate` e espera o trabalho que o arquivo pediu. */
    dispatch: async (type) => {
      const work = [];
      listeners.get(type)?.({ waitUntil: (promise) => work.push(promise) });
      await Promise.all(work);
    },
    /** Pede um endereço; `undefined` quando o arquivo deixa o navegador cuidar. */
    request: (url, { mode = 'navigate', method = 'GET' } = {}) => {
      let answer;
      const request = { url: new URL(url, ORIGIN).href, mode, method };
      listeners.get('fetch')?.({ request, respondWith: (promise) => { answer = promise; } });
      return answer;
    },
  };
}
