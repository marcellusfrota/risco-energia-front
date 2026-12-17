// Gera em dist/, depois do build, as páginas estáticas dos lugares (cidade/<slug>/index.html),
// o sitemap.xml e a lista dos lugares no fim do llms.txt. Lê a API com o cliente e as regras de
// texto do próprio front (o Node 22 roda os .ts direto).
//
// Uso, na pasta front/, depois do build:  node scripts/paginas.mjs [--api http://127.0.0.1:8000]
// Sem --api, lê a API de produção. O npm run publicar chama generatePages sozinho.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { placePath } from '../src/domain/rules/addresses.ts';
import { staticSummary } from '../src/domain/rules/staticSummary.ts';
import { ApiLuzometroGateway } from '../src/infrastructure/api/apiLuzometroGateway.ts';
import { createHttpClient } from '../src/infrastructure/http/httpClient.ts';
import { API_URL } from './publish-plan.mjs';
import { SITE, llmsCities, renderPage, sitemapXml } from './static-pages.mjs';

const PARALLEL = 4;

/** Como Promise.all, mas com no máximo `limit` chamadas à API ao mesmo tempo. */
async function mapLimited(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/** Reescreve a seção dos lugares do llms.txt (rodar duas vezes não duplica a lista). */
function writeLlms(dist, entries) {
  const path = join(dist, 'llms.txt');
  const text = readFileSync(path, 'utf8');
  const start = text.indexOf('\n## Municípios');
  const base = (start >= 0 ? text.slice(0, start) : text).replace(/\s+$/, '\n');
  writeFileSync(path, base + llmsCities(entries));
}

export async function generatePages({ api = API_URL, dist = 'dist', today = new Date() } = {}) {
  const gateway = new ApiLuzometroGateway(createHttpClient({ baseUrl: api, timeoutMs: 20_000 }), api);
  const template = readFileSync(join(dist, 'index.html'), 'utf8');
  const ce = { code: 'ce', name: 'Ceará' };
  const [meta, state, cities] = await Promise.all([gateway.getMeta(ce.code), gateway.getState(ce), gateway.listMunicipalities(ce.code)]);
  const municipalities = await mapLimited(cities.withSheet, PARALLEL, (item) => gateway.getMunicipality(item.code));
  const pages = new Map();
  for (const place of [state, ...municipalities]) {
    const path = placePath(place.name);
    const other = pages.get(path);
    if (other) throw new Error(`${other} e ${place.name} teriam o mesmo endereço (${path}); nada foi gerado a mais.`);
    pages.set(path, place.name);
    const dir = join(dist, ...path.slice(1).split('/'));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), renderPage(template, { code: place.code, path, summary: staticSummary(place, meta) }));
  }
  const urls = [`${SITE}/`, ...[...pages.keys()].map((path) => `${SITE}${path}`)];
  writeFileSync(join(dist, 'sitemap.xml'), sitemapXml(urls, today.toISOString().slice(0, 10)));
  writeLlms(dist, [...pages].map(([path, name]) => ({ name, url: `${SITE}${path}` })));
  return pages.size;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const index = args.indexOf('--api');
  const api = index >= 0 ? args[index + 1] : API_URL;
  const count = await generatePages({ api });
  console.log(`${count} páginas de lugares, sitemap.xml e llms.txt gerados em dist/ a partir de ${api}.`);
}
