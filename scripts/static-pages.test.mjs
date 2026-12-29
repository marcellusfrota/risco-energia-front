import { describe, expect, it } from 'vitest';
import { assertLinksExist, assertUniquePaths, escapeHtml, llmsPlaces, renderNotFound, renderPage, sitemapXml } from './static-pages.mjs';

const TEMPLATE = `<!doctype html>
<html lang="pt-BR">
  <head>
    <title>Luzômetro · a energia da sua cidade, mês a mês</title>
    <meta
      name="description"
      content="Descrição geral."
    />
    <link rel="canonical" href="https://luzometro.com.br/" />
    <meta property="og:url" content="https://luzometro.com.br/" />
    <meta property="og:title" content="Luzômetro · a energia da sua cidade, mês a mês" />
    <meta
      property="og:description"
      content="Descrição geral."
    />
    <script type="application/ld+json">
      { "@type": "WebSite" }
    </script>
    <script type="module" crossorigin src="/assets/index-Ab12.js"></script>
  </head>
  <body>
    <div id="root">
      <!-- resumo:inicio -->
      <div class="sem-js"><h1>Luzômetro</h1></div>
      <!-- resumo:fim -->
    </div>
  </body>
</html>`;

const PAGE = {
  code: '2304400',
  path: '/cidade/fortaleza',
  summary: {
    title: 'Falta de energia em Fortaleza (CE) · Luzômetro',
    description: 'Em Fortaleza, "aspas" & mais.',
    heading: 'Falta de energia em Fortaleza',
    paragraphs: ['Primeiro <parágrafo>.', 'Segundo.'],
    link: { href: '/estado/ceara', text: 'Ver as outras cidades do Ceará no Luzômetro' },
  },
};

describe('página estática de um lugar', () => {
  const html = renderPage(TEMPLATE, PAGE);

  it('marca o lugar no <html> e troca título, descrição, canonical e Open Graph', () => {
    expect(html).toContain('<html lang="pt-BR" data-lugar="2304400">');
    expect(html).toContain('<title>Falta de energia em Fortaleza (CE) · Luzômetro</title>');
    expect(html).toContain('content="Em Fortaleza, &quot;aspas&quot; &amp; mais."');
    expect(html).toContain('<link rel="canonical" href="https://luzometro.com.br/cidade/fortaleza" />');
    expect(html).toContain('<meta property="og:url" content="https://luzometro.com.br/cidade/fortaleza" />');
    expect(html).toContain('<meta property="og:title" content="Falta de energia em Fortaleza (CE) · Luzômetro" />');
    expect(html).not.toContain('Descrição geral.');
  });

  it('troca o JSON-LD por uma WebPage do lugar, parte do site', () => {
    const json = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? 'null');
    expect(json).toMatchObject({
      '@type': 'WebPage',
      url: 'https://luzometro.com.br/cidade/fortaleza',
      isPartOf: { '@type': 'WebSite', url: 'https://luzometro.com.br/' },
    });
  });

  it('endereço antigo: canônica, og:url e JSON-LD apontam para o endereço novo', () => {
    const legacy = renderPage(TEMPLATE, { ...PAGE, code: 'ce', path: '/cidade/ceara', canonical: '/estado/ceara' });
    expect(legacy).toContain('<link rel="canonical" href="https://luzometro.com.br/estado/ceara" />');
    expect(legacy).toContain('<meta property="og:url" content="https://luzometro.com.br/estado/ceara" />');
    expect(legacy).toContain('"url": "https://luzometro.com.br/estado/ceara"');
    expect(legacy).toContain('<html lang="pt-BR" data-lugar="ce">');
  });

  it('põe o resumo entre os marcadores, com o texto escapado, e mantém o JavaScript', () => {
    expect(html).toContain('<h1>Falta de energia em Fortaleza</h1>');
    expect(html).toContain('<p>Primeiro &lt;parágrafo&gt;.</p>');
    expect(html).toContain('<p><a href="/estado/ceara">Ver as outras cidades do Ceará no Luzômetro</a></p>');
    expect(html).not.toContain('<h1>Luzômetro</h1>');
    expect(html).toContain('src="/assets/index-Ab12.js"');
  });

  it('renderPage usa o atributo da página', () => {
    const page = renderPage(TEMPLATE, { ...PAGE, attribute: 'data-distribuidora', code: 'enel-ce', path: '/distribuidora/enel-ce' });
    expect(page).toContain('<html lang="pt-BR" data-distribuidora="enel-ce">');
    expect(page).not.toContain('data-lugar');
  });

  it('página de escolha de quem está sem luz: o atributo vale mesmo vazio', () => {
    const page = renderPage(TEMPLATE, { ...PAGE, attribute: 'data-sem-luz', code: '', path: '/sem-luz' });
    expect(page).toContain('<html lang="pt-BR" data-sem-luz="">');
  });

  it('resumo com lista de links: cada um com o que o canal pede, escapado', () => {
    const links = [
      { href: 'https://wa.me/5519', text: 'WhatsApp (19) 2122-1696', note: 'Mande um "Oi".' },
      { href: 'tel:0800', text: 'Telefone 0800' },
    ];
    const page = renderPage(TEMPLATE, { ...PAGE, summary: { ...PAGE.summary, links } });
    expect(page).toContain('<li><a href="https://wa.me/5519">WhatsApp (19) 2122-1696</a>. Mande um &quot;Oi&quot;.</li>');
    expect(page).toContain('<li><a href="tel:0800">Telefone 0800</a></li>');
    expect(html).not.toContain('<ul>');
  });

  it('resumo com introdução: ela vem antes da lista de links', () => {
    const links = [{ href: 'tel:0800', text: 'Telefone 0800' }];
    const page = renderPage(TEMPLATE, { ...PAGE, summary: { ...PAGE.summary, intro: ['Fio caído? <Longe>.'], links } });
    const order = ['<h1>', '<p>Fio caído? &lt;Longe&gt;.</p>', '<ul>', '<p>Segundo.</p>'].map((text) => page.indexOf(text));
    expect(order.every((position) => position >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('para se o modelo mudou e algum trecho não existe', () => {
    expect(() => renderPage(TEMPLATE.replace('<!-- resumo:inicio -->', ''), PAGE)).toThrow(/resumo/);
  });
});

describe('página de endereço que não existe', () => {
  const html = renderNotFound(TEMPLATE);

  it('traz a marca da página, o título e os links, para quem está sem JavaScript', () => {
    expect(html).toContain('<html lang="pt-BR" data-pagina="nao-encontrada">');
    expect(html).toContain('<title>Página não encontrada · Luzômetro</title>');
    expect(html).toContain('<h1>Não encontramos esta página</h1>');
    expect(html).toContain('<li><a href="/sem-luz">Estou sem luz</a></li>');
    expect(html).toContain('<p><a href="/">Buscar a sua cidade</a></p>');
    expect(html).toContain('src="/assets/index-Ab12.js"');
  });

  it('pede para não ser indexada e não se diz versão de outra página', () => {
    expect(html).toContain('<meta name="robots" content="noindex" />');
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('application/ld+json');
  });
});

describe('sitemap e llms.txt', () => {
  it('lista a página inicial e as páginas, com a data', () => {
    const xml = sitemapXml(['https://luzometro.com.br/', 'https://luzometro.com.br/cidade/fortaleza'], '2026-12-13');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<loc>https://luzometro.com.br/cidade/fortaleza</loc><lastmod>2026-12-13</lastmod>');
    expect(xml.match(/<url>/g)).toHaveLength(2);
  });

  it('acrescenta as seções dos estados e das cidades no formato do llms.txt', () => {
    expect(
      llmsPlaces({
        states: [{ name: 'Estado de São Paulo', url: 'https://luzometro.com.br/estado/sao-paulo' }],
        cities: [{ name: 'Campinas (SP)', url: 'https://luzometro.com.br/cidade/campinas' }],
      }),
    ).toBe(
      '\n## Estados\n\n- [Estado de São Paulo](https://luzometro.com.br/estado/sao-paulo)\n' +
        '\n## Municípios\n\n- [Campinas (SP)](https://luzometro.com.br/cidade/campinas)\n',
    );
  });

  it('llmsPlaces com as distribuidoras', () => {
    const text = llmsPlaces({
      states: [{ name: 'Ceará', url: 'https://luzometro.com.br/estado/ceara' }],
      cities: [{ name: 'Fortaleza (CE)', url: 'https://luzometro.com.br/cidade/fortaleza' }],
      distributors: [
        { name: 'Enel CE', url: 'https://luzometro.com.br/distribuidora/enel-ce' },
        { name: 'A distribuidora do Ceará', url: 'https://luzometro.com.br/distribuidoras/ceara' },
      ],
    });
    expect(text.endsWith(
      '\n## Distribuidoras\n\n- [A distribuidora do Ceará](https://luzometro.com.br/distribuidoras/ceara)\n' +
        '- [Enel CE](https://luzometro.com.br/distribuidora/enel-ce)\n',
    )).toBe(true);
  });

  it('llmsPlaces com as páginas de quem está sem luz, no fim', () => {
    const text = llmsPlaces({ states: [], cities: [], outage: [{ name: 'Estou sem luz', url: 'https://luzometro.com.br/sem-luz' }] });
    expect(text.endsWith('\n## Falta de luz: como avisar a distribuidora\n\n- [Estou sem luz](https://luzometro.com.br/sem-luz)\n')).toBe(true);
    const help = llmsPlaces({ states: [], cities: [], help: [{ name: 'Seus direitos', url: 'https://luzometro.com.br/direitos' }] });
    expect(help.endsWith('\n## Tempo sem luz, energia solar, direitos, assistentes, empresas, prefeituras e o projeto\n\n- [Seus direitos](https://luzometro.com.br/direitos)\n')).toBe(true);
  });

  it('para se dois lugares teriam o mesmo endereço, citando os dois', () => {
    expect(() =>
      assertUniquePaths([
        { path: '/cidade/x', name: 'X (CE)' },
        { path: '/cidade/x', name: 'X (SP)' },
      ]),
    ).toThrow('X (CE) e X (SP) teriam o mesmo endereço (/cidade/x)');
    expect(() =>
      assertUniquePaths([
        { path: '/cidade/sao-paulo', name: 'São Paulo (SP)' },
        { path: '/estado/sao-paulo', name: 'Estado de São Paulo' },
      ]),
    ).not.toThrow();
  });

  it('para se um resumo leva a um endereço do site sem página, citando os dois', () => {
    const page = (path, summary) => ({ path, name: path, summary: { link: { href: '/', text: 'Início' }, ...summary } });
    const nova = { href: '/distribuidora/nova-sp', text: 'Nova SP' };
    expect(() => assertLinksExist([page('/distribuidoras', { links: [nova] })])).toThrow(
      '/distribuidoras leva a /distribuidora/nova-sp, que não tem página',
    );
    expect(() => assertLinksExist([page('/sobre', { link: nova })])).toThrow('/sobre leva a /distribuidora/nova-sp');
    expect(() =>
      assertLinksExist([
        page('/distribuidoras', {
          links: [nova, { href: '/distribuidora/nova-sp#d=nova-sp&tela=anos', text: 'Anos' }, { href: 'https://exemplo.com.br/x', text: 'Fora' }, { href: 'tel:0800', text: 'Ligar' }],
        }),
        page('/distribuidora/nova-sp'),
      ]),
    ).not.toThrow();
  });

  it('escapa o que o HTML exige', () => {
    expect(escapeHtml(`a & b <c> "d" 'e'`)).toBe('a &amp; b &lt;c&gt; &quot;d&quot; &#39;e&#39;');
  });
});
