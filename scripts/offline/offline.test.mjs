import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { offlineFiles, offlinePages, workerCode, writeWorker } from '../offline.mjs';
import { fakeScope } from './fakeScope.mjs';

const FONTS = [
  'assets/fraunces-latin-full-normal-Aa1_.woff2',
  'assets/atkinson-hyperlegible-latin-400-normal-Bb2-.woff2',
  'assets/atkinson-hyperlegible-latin-700-normal-Cc3.woff2',
];
const OTHERS = [
  'index.html', 'favicon.svg', 'assets/ceara-X.js', 'assets/StateMap-Y.js',
  'assets/fraunces-latin-ext-full-normal-D.woff2', 'assets/atkinson-hyperlegible-latin-400-normal-E.woff',
  'assets/atkinson-hyperlegible-latin-ext-400-normal-F.woff2',
];
const htmlOf = (version) => `<!doctype html>\n<html lang="pt-BR">\n<head>
<link rel="icon" href="/favicon.svg" />
<script type="module" crossorigin src="/assets/index-${version}.js"></script>
<link rel="stylesheet" crossorigin href="/assets/index-${version}.css">
</head><body>${version}</body></html>`;
const filesOf = (version) => [...OTHERS, ...FONTS, `assets/index-${version}.js`, `assets/index-${version}.css`];
const codeOf = (version) => workerCode(htmlOf(version), filesOf(version));

const page = (body, status = 200) => new Response(body, { status, headers: { 'Content-Type': 'text/html' } });
/** O site no ar numa versão: a página inicial, os arquivos dela e qualquer outra página. */
const online = (version) => async (path) => {
  if (path === '/') return page(htmlOf(version));
  return page(`rede:${path}`);
};
const offline = async () => { throw new TypeError('Failed to fetch'); };
const never = () => new Promise(() => {});

/** Um navegador que já visitou a versão `v1` e agora tem outra rede. */
async function visited(network) {
  let current = online('v1');
  const scope = fakeScope((path, options) => current(path, options));
  scope.run(codeOf('v1'));
  await scope.dispatch('install');
  await scope.dispatch('activate');
  current = network;
  return scope;
}

afterEach(() => { vi.useRealTimers(); });

describe('o que entra na cópia', () => {
  it('o código, o estilo e as três fontes do texto; mapas e fontes de outros alfabetos ficam fora', () => {
    expect(offlineFiles(htmlOf('v1'), filesOf('v1'))).toEqual([
      '/assets/index-v1.js', '/assets/index-v1.css', ...FONTS.map((font) => `/${font}`),
    ]);
  });

  it('para com erro se faltar uma fonte ou o código no build', () => {
    expect(() => offlineFiles(htmlOf('v1'), filesOf('v1').filter((f) => f !== FONTS[0]))).toThrow(/fonte/);
    expect(() => offlineFiles('<html lang="pt-BR"></html>', filesOf('v1'))).toThrow(/código/);
  });

  it('para com erro se a página inicial pedir um arquivo que não está na cópia', () => {
    const html = htmlOf('v1').replace('</head>', '<link rel="modulepreload" href="/assets/comum-Z.js"></head>');
    expect(() => offlineFiles(html, filesOf('v1'))).toThrow('/assets/comum-Z.js');
  });

  it('as páginas que não dependem da API, com a marca de cada uma', () => {
    const pages = offlinePages();
    expect(pages['/']).toBe('');
    expect(pages['/sem-luz']).toBe(' data-sem-luz=""');
    expect(pages['/sem-luz/enel-ce']).toBe(' data-sem-luz="enel-ce"');
    expect(pages['/direitos']).toBe(' data-pagina="direitos"');
    expect(pages['/sobre']).toBe(' data-pagina="sobre"');
    expect(pages['/empresas']).toBe(' data-pagina="empresas"');
    expect(pages['/prefeituras']).toBe(' data-pagina="prefeituras"');
    expect(pages['/distribuidoras']).toBe(' data-distribuidoras=""');
    // Só a busca precisa da API, e a página diz isso sozinha.
    expect(pages['/tempo-sem-luz']).toBe(' data-pagina="tempo-sem-luz"');
    expect(pages['/taxacao-do-sol']).toBe(' data-pagina="taxacao-do-sol"');
    expect(pages['/calculadora-solar']).toBe(' data-pagina="calculadora-solar"');
    expect(pages['/prepare-seu-negocio']).toBe(' data-pagina="prepare-seu-negocio"');
    expect(pages['/relatorio-do-municipio']).toBe(' data-pagina="relatorio-do-municipio"');
    expect(pages['/comparar-cidades']).toBe(' data-pagina="comparar-cidades"');
    expect(Object.keys(pages)).toHaveLength(1 + 1 + 11 + 12 + 1);
  });
});

describe('site com internet', () => {
  it('toda página vem da rede, e a API e as fotos não passam pela cópia', async () => {
    const scope = await visited(online('v1'));
    expect(await (await scope.request('/sem-luz')).text()).toBe('rede:/sem-luz');
    expect(await (await scope.request('/cidade/fortaleza')).text()).toBe('rede:/cidade/fortaleza');
    expect(scope.request('https://api.luzometro.com.br/v1/states', { mode: 'cors' })).toBeUndefined();
    expect(scope.request('/assets/ceara-X.js', { mode: 'cors' })).toBeUndefined();
    expect(scope.request('/', { method: 'POST' })).toBeUndefined();
  });

  it('erro do servidor aparece como é, sem trocar pela cópia', async () => {
    const scope = await visited(async () => page('fora do ar', 503));
    expect((await scope.request('/')).status).toBe(503);
  });

  it('código, estilo e fontes da versão guardada saem da cópia, sem ir à rede', async () => {
    const scope = await visited(offline);
    const before = scope.seen.requests.length;
    expect(await (await scope.request('/assets/index-v1.js', { mode: 'cors' })).text()).toBe('rede:/assets/index-v1.js');
    expect(scope.seen.requests).toHaveLength(before);
  });
});

describe('site sem internet', () => {
  it.each([
    ['/', '<html lang="pt-BR">'],
    ['/#sem-luz', '<html lang="pt-BR">'],
    ['/sem-luz', '<html lang="pt-BR" data-sem-luz="">'],
    ['/sem-luz/', '<html lang="pt-BR" data-sem-luz="">'],
    ['/sem-luz/enel-ce', '<html lang="pt-BR" data-sem-luz="enel-ce">'],
    ['/direitos', '<html lang="pt-BR" data-pagina="direitos">'],
    ['/cidade/fortaleza', '<html lang="pt-BR">'],
  ])('%s abre a cópia na página certa', async (path, tag) => {
    const scope = await visited(offline);
    const response = await scope.request(path);
    expect(response.headers.get('Content-Type')).toBe('text/html; charset=utf-8');
    const html = await response.text();
    expect(html).toContain(tag);
    expect(html).toContain('/assets/index-v1.js');
  });

  it('rede que não responde em 4 segundos: a página guardada abre', async () => {
    const scope = await visited(never);
    vi.useFakeTimers();
    const answer = scope.request('/sem-luz');
    await vi.advanceTimersByTimeAsync(4000);
    expect(await (await answer).text()).toContain('data-sem-luz=""');
  });

  it('conexão lenta numa cidade: espera a rede, não troca pela página inicial', async () => {
    let answerNetwork;
    const scope = await visited(() => new Promise((resolve) => { answerNetwork = resolve; }));
    vi.useFakeTimers();
    const answer = scope.request('/cidade/fortaleza');
    await vi.advanceTimersByTimeAsync(20_000);
    answerNetwork(page('Fortaleza'));
    expect(await (await answer).text()).toBe('Fortaleza');
  });

  it('se o navegador apagou a cópia, segue como um site comum', async () => {
    const lost = await visited(offline);
    lost.stores.clear();
    await expect(lost.request('/sem-luz')).rejects.toThrow('Failed to fetch');
    const slow = await visited(() => new Promise((resolve) => { setTimeout(() => { resolve(page('demorou')); }, 6000); }));
    slow.stores.clear();
    vi.useFakeTimers();
    const answer = slow.request('/sem-luz');
    await vi.advanceTimersByTimeAsync(6000);
    expect(await (await answer).text()).toBe('demorou');
  });
});

describe('troca de versão', () => {
  /** Uma versão nova chegando a quem tem a `v1` guardada. */
  async function update(network, stores) {
    const scope = fakeScope(network, stores);
    scope.run(codeOf('v2'));
    await scope.dispatch('install');
    await scope.dispatch('activate');
    return scope;
  }

  it('a nova entra inteira, assume e apaga só as cópias do Luzômetro', async () => {
    const { stores } = await visited(offline);
    stores.set('de-outro-site', {});
    const [old] = stores.keys();
    const scope = await update(online('v2'), stores);
    expect(scope.seen.skipWaiting).toBe(1);
    expect([...stores.keys()]).toHaveLength(2);
    expect(stores.has(old)).toBe(false);
    expect(stores.has('de-outro-site')).toBe(true);
    expect(scope.seen.requests[0]).toEqual(['/', 'reload']);
  });

  it.each([
    ['a rede ainda entrega a página inicial da versão antiga', online('v1')],
    ['falta um arquivo', async (path) => (path === '/' ? page(htmlOf('v2')) : page('não achei', 404))],
    ['a página inicial dá erro', async () => page(htmlOf('v2'), 500)],
  ])('%s: a troca falha e a cópia antiga continua', async (_, network) => {
    const { stores } = await visited(offline);
    const before = [...stores.keys()];
    await expect(update(network, stores)).rejects.toThrow();
    expect([...stores.keys()]).toEqual(before);
  });

  it('o mesmo build gera o mesmo arquivo; qualquer mudança gera outra cópia', () => {
    expect(codeOf('v1')).toBe(codeOf('v1'));
    const name = (code) => /luzometro-[0-9a-f]{12}/.exec(code)?.[0];
    expect(name(codeOf('v1'))).toBeDefined();
    expect(name(codeOf('v2'))).not.toBe(name(codeOf('v1')));
  });
});

describe('arquivo gravado no build', () => {
  // Pasta fixa: neste Windows as sobras de mkdtemp na pasta temporária não aparecem.
  const root = join('node_modules', '.cache', 'offline-teste');
  let dist;
  beforeEach(() => {
    mkdirSync(root, { recursive: true });
    dist = mkdtempSync(join(root, 'dist-'));
    mkdirSync(join(dist, 'assets'));
    for (const file of filesOf('v1')) writeFileSync(join(dist, file), file === 'index.html' ? htmlOf('v1') : file);
  });
  afterEach(() => { rmSync(root, { recursive: true, force: true }); });

  it('sw.js é o da versão do build', () => {
    writeWorker(dist);
    expect(readFileSync(join(dist, 'sw.js'), 'utf8')).toBe(codeOf('v1'));
  });

  it('botão de emergência: apaga as cópias do Luzômetro, se desliga e não responde a mais nada', async () => {
    writeWorker(dist, { off: true });
    const { stores } = await visited(offline);
    stores.set('de-outro-site', {});
    const scope = fakeScope(offline, stores);
    scope.run(readFileSync(join(dist, 'sw.js'), 'utf8'));
    await scope.dispatch('install');
    await scope.dispatch('activate');
    expect([...stores.keys()]).toEqual(['de-outro-site']);
    expect(scope.seen).toMatchObject({ skipWaiting: 1, unregister: 1 });
    expect(scope.request('/sem-luz')).toBeUndefined();
  });
});
