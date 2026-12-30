// Gera em dist/, depois do build, as páginas estáticas dos estados (estado/<slug>/index.html), das
// cidades, com e sem ficha (cidade/<slug>/index.html), das distribuidoras
// (distribuidora/<slug>/index.html), das listagens (distribuidoras/index.html e distribuidoras/<slug>/index.html) e de
// quem está sem luz (sem-luz/index.html e sem-luz/<slug>/index.html), as páginas fixas
// (tempo-sem-luz/index.html, calculadora-solar/index.html, prepare-seu-negocio/index.html, relatorio-do-municipio/index.html, comparar-cidades/index.html, taxacao-do-sol/index.html, direitos/index.html, mcp/index.html, empresas/index.html, prefeituras/index.html, sobre/index.html e privacidade/index.html), a de endereço que não existe (404.html), o arquivo lido pelo servidor MCP (dados/assistentes.json),
// o sitemap.xml e a lista das
// páginas no fim do llms.txt. Lê a API com o cliente e as regras de texto
// do próprio front (o Node 22 roda os .ts direto).
//
// Uso, na pasta front/, depois do build:  node scripts/paginas.mjs [--api http://127.0.0.1:8000]
// Sem --api, lê a API de produção. O npm run publicar chama generatePages sozinho.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NotFoundError } from '../src/application/errors.ts';
import { compareNames } from '../src/domain/format/text.ts';
import { ASSISTANT_HASH, BUSINESS_HASH, COMPARE_HASH, DURATION_HASH, placePath, PRIVACY_HASH, PROJECT_HASH, REPORT_HASH, RIGHTS_HASH, SOLAR_HASH, statePath, SUN_TAX_HASH } from '../src/domain/rules/addresses.ts';
import { buildAssistantData } from '../src/domain/rules/assistant/data.ts';
import { assistantSummary } from '../src/domain/rules/assistant/staticSummary.ts';
import { policySummary } from '../src/domain/rules/privacy/policySummary.ts';
import { durationPath } from '../src/domain/rules/duration/links.ts';
import { durationSummary } from '../src/domain/rules/duration/staticSummary.ts';
import { distributorPath, distributorSlug, distributorsPath } from '../src/domain/rules/distributor/addresses.ts';
import { distributorsTitle } from '../src/domain/rules/distributor/list.ts';
import { allDistributorsSummary, distributorSummary, distributorsSummary } from '../src/domain/rules/distributor/staticSummary.ts';
import { guideByCode, OUTAGE_GUIDES } from '../src/domain/rules/outage/guides/index.ts';
import { outagePath } from '../src/domain/rules/outage/links.ts';
import { outageChoiceSummary, outageGuideSummary } from '../src/domain/rules/outage/staticSummary.ts';
import { AUDIENCES } from '../src/domain/rules/audience/audiences.ts';
import { audienceSummary } from '../src/domain/rules/audience/staticSummary.ts';
import { projectSummary } from '../src/domain/rules/project/staticSummary.ts';
import { compareSummary } from '../src/domain/rules/compare/staticSummary.ts';
import { reportSummary } from '../src/domain/rules/report/staticSummary.ts';
import { rightsSummary } from '../src/domain/rules/rights/staticSummary.ts';
import { businessSummary } from '../src/domain/rules/business/staticSummary.ts';
import { solarSummary } from '../src/domain/rules/solar/staticSummary.ts';
import { soleCity } from '../src/domain/rules/soleCity.ts';
import { statePhrases } from '../src/domain/rules/states.ts';
import { staticSummary } from '../src/domain/rules/staticSummary.ts';
import { sunTaxSummary } from '../src/domain/rules/sunTax/staticSummary.ts';
import { withoutSheetSummary } from '../src/domain/rules/staticSummaryWithoutSheet.ts';
import { ApiLuzometroGateway } from '../src/infrastructure/api/apiLuzometroGateway.ts';
import { createHttpClient } from '../src/infrastructure/http/httpClient.ts';
import { API_URL } from './publish-plan.mjs';
import { HELP_SECTION, OUTAGE_SECTION, SITE, assertLinksExist, assertUniquePaths, llmsPlaces, renderNotFound, renderPage, sitemapXml } from './static-pages.mjs';

const PARALLEL = 4;

/** Endereço já publicado de um estado: continua no ar, com a canônica no endereço novo. */
const LEGACY_STATE_PATHS = { ce: '/cidade/ceara' };

const isoDay = (date) => date.toISOString().slice(0, 10);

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

/** Reescreve as seções dos lugares do llms.txt (rodar duas vezes não duplica as listas). */
function writeLlms(dist, places) {
  const path = join(dist, 'llms.txt');
  const text = readFileSync(path, 'utf8');
  const starts = ['\n## Estados', '\n## Municípios', '\n## Distribuidoras', `\n## ${OUTAGE_SECTION}`, `\n## ${HELP_SECTION}`].map((heading) => text.indexOf(heading)).filter((i) => i >= 0);
  const base = (starts.length > 0 ? text.slice(0, Math.min(...starts)) : text).replace(/\s+$/, '\n');
  writeFileSync(path, base + llmsPlaces(places));
}

/** As páginas de um estado: a dele (e a do endereço antigo), as das cidades com ficha e as das sem ficha. Devolve também os metadados e o tempo de volta da luz. */
async function statePages(gateway, ref, cities) {
  const sole = soleCity(cities);
  const [meta, state] = await Promise.all([gateway.getMeta(ref.code), sole === null ? gateway.getState(ref) : null]);
  const municipalities = await mapLimited(cities.withSheet, PARALLEL, (item) => gateway.getMunicipality(item.code));
  const label = (name) => `${name} (${meta.state.abbreviation})`;
  if (sole !== null) {
    // O endereço do estado mostra a cidade, com a canônica na página dela: duas páginas iguais seriam repetição.
    const [only] = municipalities;
    const city = {
      kind: 'city', code: only.code, name: label(only.name), path: placePath(only.name), summary: staticSummary(only, meta, { sole: true }),
    };
    return { meta, duration: only.duration, pages: [city, { ...city, kind: 'legacy', path: statePath(ref.name), canonical: city.path }] };
  }
  const own = { kind: 'state', code: ref.code, name: statePhrases(meta.state).label, path: statePath(ref.name), summary: staticSummary(state, meta) };
  const legacy = LEGACY_STATE_PATHS[ref.code];
  const pages = [
    own,
    ...(legacy ? [{ ...own, kind: 'legacy', path: legacy, canonical: own.path }] : []),
    ...municipalities.map((m) => ({
      kind: 'city', code: m.code, name: label(m.name), path: placePath(m.name), summary: staticSummary(m, meta),
    })),
    ...cities.withoutSheet.map((c) => ({
      kind: 'city', code: c.code, name: label(c.name), path: placePath(c.name), summary: withoutSheetSummary(c, meta),
    })),
  ];
  return { pages, meta, duration: state.duration };
}

/** As distribuidoras de um estado e as páginas delas: a listagem e a de cada uma. */
async function distributorPages(gateway, ref, sole) {
  let list;
  try {
    list = await gateway.listDistributors(ref.code);
  } catch (error) {
    if (!(error instanceof NotFoundError)) throw error;
    throw new Error(
      `A API não tem as páginas das distribuidoras de ${ref.name}: publique a API e os arquivos novos antes do front. Nada foi gerado.`,
    );
  }
  const pages = await mapLimited(list.items, PARALLEL, (item) => gateway.getDistributor(ref.code, item.code));
  const listing = [
    {
      kind: 'distributors', attribute: 'data-distribuidoras', code: ref.code,
      name: distributorsTitle(ref, list.items.length), path: distributorsPath(ref.name), summary: distributorsSummary(list, ref, sole),
    },
    ...pages.map((page) => ({
      kind: 'distributor', attribute: 'data-distribuidora', code: distributorSlug(page.code),
      name: page.name, path: distributorPath(page.code), summary: distributorSummary(page, ref, sole),
    })),
  ];
  return { distributors: list.items, pages: listing };
}

/**
 * Todas as distribuidoras, por estado: a lista dos guias. `outagePages` para se faltar o guia de alguma da API, e
 * `assertLinksExist`, se sobrar um guia sem página.
 */
function allDistributorsPage() {
  const summary = allDistributorsSummary();
  return { kind: 'distributors', attribute: 'data-distribuidoras', code: '', name: summary.heading, path: distributorsPath(), summary };
}

/** A escolha da distribuidora e o guia de cada uma. Não vêm da API, mas toda distribuidora dela precisa ter guia. */
function outagePages(distributors) {
  const missing = distributors.filter((d) => guideByCode(d.code) === null).map((d) => d.name);
  if (missing.length > 0) {
    throw new Error(`Falta o guia de falta de luz de ${missing.join(', ')} (src/domain/rules/outage/guides/). Nada foi gerado.`);
  }
  const page = (code, path, summary) => ({ kind: 'outage', attribute: 'data-sem-luz', code, name: summary.heading, path, summary });
  return [
    page('', outagePath(), outageChoiceSummary()),
    ...OUTAGE_GUIDES.map((guide) => page(distributorSlug(guide.code), outagePath(guide.code), outageGuideSummary(guide))),
  ];
}

/** Sem o número, a página no ar diria "ainda não está disponível": os dados novos sobem antes do site. */
function requireDuration({ meta, duration }) {
  if (duration === null) {
    throw new Error(`A API não tem o tempo de volta da luz de ${meta.state.name}: publique a API e os arquivos novos antes do front. Nada foi gerado.`);
  }
  return { meta, duration };
}

/** Sem nenhum preço, o artigo e a calculadora iriam ao ar sem valor: os dados novos sobem antes do site. */
function requirePrices(distributors) {
  if (distributors.every(({ tariff }) => tariff == null)) {
    throw new Error('A API não tem o preço da energia de nenhuma distribuidora: publique a API e os arquivos novos antes do front. Nada foi gerado.');
  }
  return distributors;
}

/** As páginas de um endereço só, tempo de volta, calculadora solar, a do negócio, o relatório do município, comparar cidades, taxação do sol, direitos, conector, os dois públicos, projeto e privacidade: o nome é o do hash e o de `data-pagina`. */
function helpPages(states, distributors, today) {
  const page = (hash, summary) => ({
    kind: 'help', attribute: 'data-pagina', code: hash.slice(1), name: summary.heading, path: `/${hash.slice(1)}`, summary,
  });
  return [
    page(DURATION_HASH, durationSummary(states.map(requireDuration))),
    page(SOLAR_HASH, solarSummary()),
    page(BUSINESS_HASH, businessSummary()),
    page(REPORT_HASH, reportSummary()),
    page(COMPARE_HASH, compareSummary()),
    page(SUN_TAX_HASH, sunTaxSummary(requirePrices(distributors), today)),
    page(RIGHTS_HASH, rightsSummary()),
    page(ASSISTANT_HASH, assistantSummary()),
    ...AUDIENCES.map((audience) => page(audience.hash, audienceSummary(audience))),
    page(PROJECT_HASH, projectSummary()),
    page(PRIVACY_HASH, policySummary()),
  ];
}

/**
 * Tudo o que a geração grava, sem gravar nada: as páginas (estados, cidades, distribuidoras, quem está
 * sem luz e as fixas) e o arquivo para assistentes, feito com os mesmos dados.
 */
export async function collectSite(gateway, today = new Date()) {
  const pages = [];
  const states = [];
  const distributors = [];
  for (const ref of await gateway.listStates()) {
    const cities = await gateway.listMunicipalities(ref.code);
    const own = await distributorPages(gateway, ref, soleCity(cities));
    distributors.push(...own.distributors);
    const { pages: places, meta, duration } = await statePages(gateway, ref, cities);
    pages.push(...places, ...own.pages);
    states.push({ meta, cities, duration });
  }
  return {
    pages: [...pages, allDistributorsPage(), ...outagePages(distributors), ...helpPages(states, distributors, isoDay(today))],
    assistant: buildAssistantData({ states, site: SITE, generatedOn: isoDay(today) }),
  };
}

/** As páginas do sitemap e do llms.txt: sem a antiga do Ceará nem a do estado com uma cidade só. */
export function canonicalPages(pages) {
  return pages.filter((page) => page.canonical === undefined);
}

export async function generatePages({ api = API_URL, dist = 'dist', today = new Date() } = {}) {
  const gateway = new ApiLuzometroGateway(createHttpClient({ baseUrl: api, timeoutMs: 20_000 }), api);
  const template = readFileSync(join(dist, 'index.html'), 'utf8');
  const { pages, assistant } = await collectSite(gateway, today);
  assertUniquePaths(pages);
  assertLinksExist(pages);
  for (const page of pages) {
    const dir = join(dist, ...page.path.slice(1).split('/'));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), renderPage(template, page));
  }
  // A de endereço que não existe fica fora das listas: não é um endereço para visitar.
  writeFileSync(join(dist, '404.html'), renderNotFound(template));
  const canonical = canonicalPages(pages);
  const entry = (p) => ({ name: p.name, url: `${SITE}${p.path}` });
  writeFileSync(
    join(dist, 'sitemap.xml'),
    sitemapXml([`${SITE}/`, ...canonical.map((p) => `${SITE}${p.path}`)], isoDay(today)),
  );
  mkdirSync(join(dist, 'dados'), { recursive: true });
  writeFileSync(join(dist, 'dados', 'assistentes.json'), JSON.stringify(assistant));
  writeLlms(dist, {
    states: canonical.filter((p) => p.kind === 'state').map(entry),
    cities: canonical
      .filter((p) => p.kind === 'city')
      .sort((a, b) => compareNames(a.name, b.name))
      .map(entry),
    distributors: canonical.filter((p) => p.kind === 'distributor' || p.kind === 'distributors').map(entry),
    outage: canonical.filter((p) => p.kind === 'outage').map(entry),
    help: canonical.filter((p) => p.kind === 'help').map(entry),
  });
  return pages.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const index = args.indexOf('--api');
  const api = index >= 0 ? args[index + 1] : API_URL;
  const count = await generatePages({ api });
  console.log(`${count} páginas, sitemap.xml e llms.txt gerados em dist/ a partir de ${api}.`);
}
