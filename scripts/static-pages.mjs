// Montagem das páginas estáticas dos lugares a partir do index.html do build: título, descrição,
// canonical, Open Graph, JSON-LD e o resumo em HTML (entre os marcadores do #root). Também o
// sitemap.xml e a seção dos lugares no llms.txt. Funções puras; o gerador é paginas.mjs.

import { NOT_FOUND_PAGE } from '../src/domain/rules/addresses.ts';
import { notFoundSummary } from '../src/domain/rules/notFound.ts';

export const SITE = 'https://luzometro.com.br';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (char) => ENTITIES[char]);
}

/** Troca o único trecho que casa com `pattern`; se não houver exatamente um, o modelo mudou. */
function replaceOnce(html, pattern, replace, label) {
  const global = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`);
  const count = html.match(global)?.length ?? 0;
  if (count !== 1) throw new Error(`O index.html do build não tem exatamente um trecho de ${label} (${count}).`);
  return html.replace(pattern, replace);
}

function jsonLd(page, url) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.summary.heading,
    url,
    inLanguage: 'pt-BR',
    description: page.summary.description,
    isPartOf: { '@type': 'WebSite', name: 'Luzômetro', url: `${SITE}/` },
  };
  // "<" escapado: o JSON fica dentro de uma tag <script>.
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

/** Lista de links do resumo (as distribuidoras ou os canais de quem está sem luz); sem lista, nada. */
function linksHtml(links = []) {
  if (links.length === 0) return [];
  const items = links.map(({ href, text, note }) => {
    const after = note === undefined ? '' : `. ${escapeHtml(note)}`;
    return `          <li><a href="${escapeHtml(href)}">${escapeHtml(text)}</a>${after}</li>`;
  });
  return ['        <ul>', ...items, '        </ul>'];
}

function summaryHtml(summary) {
  const paragraphs = (texts = []) => texts.map((text) => `        <p>${escapeHtml(text)}</p>`);
  const { href, text } = summary.link;
  return [
    '<!-- resumo:inicio -->',
    '      <div class="sem-js">',
    `        <h1>${escapeHtml(summary.heading)}</h1>`,
    ...paragraphs(summary.intro),
    ...linksHtml(summary.links),
    ...paragraphs(summary.paragraphs),
    `        <p><a href="${escapeHtml(href)}">${escapeHtml(text)}</a></p>`,
    '      </div>',
    '      <!-- resumo:fim -->',
  ].join('\n');
}

/**
 * HTML da página de um lugar ou de uma distribuidora: `page` = { code, path, canonical?, attribute?,
 * summary } (summary vem de staticSummary, withoutSheetSummary ou dos resumos das distribuidoras e da falta de luz).
 * Sem `canonical`, a canônica é o próprio endereço. `attribute` marca o `<html>` (padrão
 * `data-lugar`; nas distribuidoras, `data-distribuidora` ou `data-distribuidoras`; na falta de luz,
 * `data-sem-luz`, vazio na página de escolha; nas páginas fixas, `data-pagina`).
 */
export function renderPage(template, page) {
  const url = `${SITE}${page.canonical ?? page.path}`;
  const { title, description } = page.summary;
  let html = template;
  const attribute = page.attribute ?? 'data-lugar';
  html = replaceOnce(html, /<html lang="pt-BR">/, () => `<html lang="pt-BR" ${attribute}="${escapeHtml(page.code)}">`, 'html');
  html = replaceOnce(html, /<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`, 'title');
  html = replaceOnce(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, (_, a, b) => `${a}${escapeHtml(description)}${b}`, 'description');
  html = replaceOnce(html, /(<link rel="canonical" href=")[^"]*(")/, (_, a, b) => `${a}${url}${b}`, 'canonical');
  html = replaceOnce(html, /(<meta property="og:url" content=")[^"]*(")/, (_, a, b) => `${a}${url}${b}`, 'og:url');
  html = replaceOnce(html, /(<meta property="og:title" content=")[^"]*(")/, (_, a, b) => `${a}${escapeHtml(title)}${b}`, 'og:title');
  html = replaceOnce(
    html,
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    (_, a, b) => `${a}${escapeHtml(description)}${b}`,
    'og:description',
  );
  html = replaceOnce(
    html,
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    () => `<script type="application/ld+json">\n${jsonLd(page, url)}\n    </script>`,
    'JSON-LD',
  );
  html = replaceOnce(html, /<!-- resumo:inicio -->[\s\S]*?<!-- resumo:fim -->/, () => summaryHtml(page.summary), 'resumo');
  return html;
}

/**
 * Página servida no lugar de um endereço que não existe (`404.html`). Fora dos buscadores: sem canônica
 * nem JSON-LD, porque o mesmo arquivo responde por qualquer endereço errado.
 */
export function renderNotFound(template) {
  const page = { attribute: 'data-pagina', code: NOT_FOUND_PAGE, path: '/', summary: notFoundSummary() };
  const html = replaceOnce(renderPage(template, page), /<link rel="canonical" href="[^"]*" \/>/, () => '<meta name="robots" content="noindex" />', 'canonical');
  return replaceOnce(html, /\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => '', 'JSON-LD');
}

/** sitemap.xml com os endereços e a data da publicação (AAAA-MM-DD). */
export function sitemapXml(urls, lastmod) {
  const entries = urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

/** Para antes de gravar qualquer coisa se dois lugares teriam o mesmo endereço: `pages` = [{ path, name }]. */
export function assertUniquePaths(pages) {
  const seen = new Map();
  for (const { path, name } of pages) {
    const other = seen.get(path);
    if (other !== undefined) throw new Error(`${other} e ${name} teriam o mesmo endereço (${path}); nada foi gerado.`);
    seen.set(path, name);
  }
}

/** Para antes de gravar qualquer coisa se um resumo levar a um endereço do site sem página: `pages` = [{ path, name, summary }]. */
export function assertLinksExist(pages) {
  const paths = new Set(['/', ...pages.map((page) => page.path)]);
  for (const { name, summary } of pages) {
    for (const { href } of [...(summary.links ?? []), summary.link]) {
      const [path] = href.split('#');
      if (path.startsWith('/') && !paths.has(path)) throw new Error(`${name} leva a ${path}, que não tem página; nada foi gerado.`);
    }
  }
}

/** Título da seção de quem está sem luz no llms.txt. */
export const OUTAGE_SECTION = 'Falta de luz: como avisar a distribuidora';
/** Título da seção das páginas de um endereço só (tempo de volta, energia solar, direitos, conector, os dois públicos, projeto e privacidade) no llms.txt. */
export const HELP_SECTION = 'Tempo sem luz, energia solar, direitos, assistentes, empresas, prefeituras e o projeto';

/**
 * Seções das páginas para o fim do llms.txt: { states, cities, distributors?, outage?, help? }, cada uma uma
 * lista de { name, url }. As distribuidoras e as listagens entram em ordem de nome.
 */
export function llmsPlaces({ states, cities, distributors = [], outage = [], help = [] }) {
  const list = (entries) => entries.map(({ name, url }) => `- [${name}](${url})`).join('\n');
  const places = `\n## Estados\n\n${list(states)}\n\n## Municípios\n\n${list(cities)}\n`;
  const sorted = [...distributors].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const section = (title, entries) => (entries.length === 0 ? '' : `\n## ${title}\n\n${list(entries)}\n`);
  return places + section('Distribuidoras', sorted) + section(OUTAGE_SECTION, outage) + section(HELP_SECTION, help);
}
