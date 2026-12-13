import { describe, expect, it } from 'vitest';
import { escapeHtml, llmsCities, renderPage, sitemapXml } from './static-pages.mjs';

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

  it('põe o resumo entre os marcadores, com o texto escapado, e mantém o JavaScript', () => {
    expect(html).toContain('<h1>Falta de energia em Fortaleza</h1>');
    expect(html).toContain('<p>Primeiro &lt;parágrafo&gt;.</p>');
    expect(html).toContain('<a href="/">');
    expect(html).not.toContain('<h1>Luzômetro</h1>');
    expect(html).toContain('src="/assets/index-Ab12.js"');
  });

  it('para se o modelo mudou e algum trecho não existe', () => {
    expect(() => renderPage(TEMPLATE.replace('<!-- resumo:inicio -->', ''), PAGE)).toThrow(/resumo/);
  });
});

describe('sitemap e llms.txt', () => {
  it('lista a página inicial e as páginas, com a data', () => {
    const xml = sitemapXml(['https://luzometro.com.br/', 'https://luzometro.com.br/cidade/fortaleza'], '2026-12-13');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<loc>https://luzometro.com.br/cidade/fortaleza</loc><lastmod>2026-12-13</lastmod>');
    expect(xml.match(/<url>/g)).toHaveLength(2);
  });

  it('acrescenta a seção dos lugares no formato do llms.txt', () => {
    expect(llmsCities([{ name: 'Ceará', url: 'https://luzometro.com.br/cidade/ceara' }, { name: 'Fortaleza', url: 'https://luzometro.com.br/cidade/fortaleza' }])).toBe(
      '\n## Municípios\n\n- [Ceará](https://luzometro.com.br/cidade/ceara)\n- [Fortaleza](https://luzometro.com.br/cidade/fortaleza)\n',
    );
  });

  it('escapa o que o HTML exige', () => {
    expect(escapeHtml(`a & b <c> "d" 'e'`)).toBe('a &amp; b &lt;c&gt; &quot;d&quot; &#39;e&#39;');
  });
});
