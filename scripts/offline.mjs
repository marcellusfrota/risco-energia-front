// Grava em dist/, depois do build, o sw.js: a cópia do site que abre "Estou sem luz" e os direitos sem
// internet (D-071). As regras ficam em offline/worker.js; aqui entram os arquivos e as páginas desta versão.
//
// Uso, na pasta front/, depois do build:  node scripts/offline.mjs [--dist dist] [--desligar]
// O npm run publicar chama writeWorker sozinho.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ASSISTANT_HASH, BUSINESS_HASH, CITY_HALLS_HASH, COMPANIES_HASH, COMPARE_HASH, DURATION_HASH, PRIVACY_HASH, PROJECT_HASH, REPORT_HASH, RIGHTS_HASH, SOLAR_HASH, SUN_TAX_HASH } from '../src/domain/rules/addresses.ts';
import { distributorSlug, distributorsPath } from '../src/domain/rules/distributor/addresses.ts';
import { OUTAGE_GUIDES } from '../src/domain/rules/outage/guides/index.ts';
import { outagePath } from '../src/domain/rules/outage/links.ts';

const readRule = (name) => readFileSync(join(import.meta.dirname, 'offline', name), 'utf8').replaceAll('\r\n', '\n');

const ENTRY = { código: /src="(\/assets\/[^"]+\.js)"/, estilo: /href="(\/assets\/[^"]+\.css)"/ };
/** Tudo o que a página inicial pede ao abrir: sem um destes, ela abriria em branco sem internet. */
const ASSET = /(?:src|href)="(\/assets\/[^"]+)"/g;
/** As fontes do alfabeto latino, que cobrem o português: títulos, texto e texto em negrito. */
const FONTS = [
  /^assets\/fraunces-latin-full-normal-[\w-]+\.woff2$/,
  /^assets\/atkinson-hyperlegible-latin-400-normal-[\w-]+\.woff2$/,
  /^assets\/atkinson-hyperlegible-latin-700-normal-[\w-]+\.woff2$/,
];

/** Os arquivos da cópia, com "/" no começo: o código e o estilo (sempre os dois primeiros) e as três fontes. */
export function offlineFiles(html, files) {
  const entry = Object.entries(ENTRY).map(([label, pattern]) => {
    const path = pattern.exec(html)?.[1];
    if (path === undefined) throw new Error(`O index.html do build não aponta para o ${label} do site.`);
    return path;
  });
  const fonts = FONTS.map((pattern) => {
    const file = files.find((name) => pattern.test(name));
    if (file === undefined) throw new Error(`O build não tem a fonte ${pattern.source}.`);
    return `/${file}`;
  });
  const missing = [...html.matchAll(ASSET)].map(([, path]) => path).filter((path) => !entry.includes(path) && !fonts.includes(path));
  if (missing.length > 0) throw new Error(`O index.html pede arquivos que não estão na cópia para uso sem internet: ${missing.join(', ')}.`);
  return [...entry, ...fonts];
}

/** As páginas que abrem sem a API (nas de busca, nas calculadoras, no relatório, na comparação e na tabela do artigo, só a parte dela fica de fora, com aviso): o endereço e a marca que a página estática leva no `<html>`. */
export function offlinePages() {
  const fixed = [RIGHTS_HASH, DURATION_HASH, SOLAR_HASH, BUSINESS_HASH, REPORT_HASH, COMPARE_HASH, SUN_TAX_HASH, ASSISTANT_HASH, COMPANIES_HASH, CITY_HALLS_HASH, PROJECT_HASH, PRIVACY_HASH].map((hash) => hash.slice(1));
  return Object.fromEntries([
    ['/', ''],
    [outagePath(), ' data-sem-luz=""'],
    [distributorsPath(), ' data-distribuidoras=""'],
    ...OUTAGE_GUIDES.map(({ code }) => [outagePath(code), ` data-sem-luz="${distributorSlug(code)}"`]),
    ...fixed.map((name) => [`/${name}`, ` data-pagina="${name}"`]),
  ]);
}

/** O texto do sw.js. O nome da cópia vem do conteúdo: o mesmo build não provoca troca, e qualquer mudança, sim. */
export function workerCode(html, files) {
  const rules = readRule('worker.js');
  const content = { files: offlineFiles(html, files), pages: offlinePages() };
  const version = createHash('sha256').update(JSON.stringify([html, content, rules])).digest('hex').slice(0, 12);
  return `const COPY = ${JSON.stringify({ name: `luzometro-${version}`, ...content }, null, 2)};\n\n${rules}`;
}

/** Grava o sw.js no build; com `off`, o do botão de emergência. */
export function writeWorker(dist, { off = false } = {}) {
  const assets = () => readdirSync(join(dist, 'assets')).map((name) => `assets/${name}`);
  const code = off ? readRule('off.js') : workerCode(readFileSync(join(dist, 'index.html'), 'utf8'), assets());
  writeFileSync(join(dist, 'sw.js'), code);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const index = args.indexOf('--dist');
  const dist = index >= 0 ? args[index + 1] : 'dist';
  const off = args.includes('--desligar');
  writeWorker(dist, { off });
  console.log(`${dist}/sw.js gravado${off ? ': desliga o uso sem internet' : ''}.`);
}
