import { describe, expect, it } from 'vitest';
import { API_URL, batchUploads, builtApiUrls, planUploads, reviewWarning, staleAssets } from './publish-plan.mjs';

describe('revisão dos contatos e das regras', () => {
  const guides = [
    { name: 'Enel CE', checkedOn: '2026-12-27' },
    { name: 'EDP SP', checkedOn: '2027-03-01' },
  ];

  it('no prazo, nenhum aviso', () => {
    expect(reviewWarning(guides, new Date('2027-03-27T12:00:00Z'))).toBeNull();
  });

  it('passados 90 dias, cita só quem venceu', () => {
    const warning = reviewWarning(guides, new Date('2027-03-28T12:00:00Z'));
    expect(warning).toContain('Enel CE');
    expect(warning).toContain('90 dias');
    expect(warning).not.toContain('EDP SP');
  });

  it('uma regra da ANEEL vencida há 91 dias também entra', () => {
    const rule = { name: 'Falta de luz longa', checkedOn: '2026-12-27' };
    const warning = reviewWarning([{ name: 'EDP SP', checkedOn: '2027-03-01' }, rule], new Date('2027-03-28T12:00:00Z'));
    expect(warning).toMatch(/contatos ou regras.*Falta de luz longa/);
  });
});

describe('envio do front ao S3', () => {
  it('manda os assets primeiro e o index.html por último', () => {
    const keys = planUploads(['index.html', 'favicon.svg', 'assets/index-Cd34.css', 'assets/index-Ab12.js']).map(
      (upload) => upload.key,
    );
    expect(keys).toEqual(['assets/index-Ab12.js', 'assets/index-Cd34.css', 'favicon.svg', 'index.html']);
  });

  it('o sw.js sobe depois do index.html: a cópia nova só é pedida com tudo no ar', () => {
    const uploads = planUploads(['sw.js', 'index.html', 'site.webmanifest', 'assets/index-Ab12.js']);
    expect(uploads.map((upload) => upload.key)).toEqual(['assets/index-Ab12.js', 'site.webmanifest', 'index.html', 'sw.js']);
    expect(uploads.at(-1)).toMatchObject({ contentType: 'text/javascript; charset=utf-8', cacheControl: 'public, max-age=60' });
    expect(batchUploads(uploads).at(-1).items.map((item) => item.key)).toEqual(['sw.js']);
  });

  it('guarda os assets por um ano e o resto por um minuto', () => {
    const [asset, page] = planUploads(['assets/index-Ab12.js', 'index.html']);
    expect(asset.cacheControl).toBe('public, max-age=31536000, immutable');
    expect(page.cacheControl).toBe('public, max-age=60');
  });

  it('dá a cada arquivo o tipo certo', () => {
    const types = Object.fromEntries(
      planUploads(['index.html', 'assets/a.js', 'assets/a.css', 'assets/f.woff2', 'favicon.svg']).map((u) => [
        u.key,
        u.contentType,
      ]),
    );
    expect(types).toEqual({
      'index.html': 'text/html; charset=utf-8',
      'assets/a.js': 'text/javascript; charset=utf-8',
      'assets/a.css': 'text/css; charset=utf-8',
      'assets/f.woff2': 'font/woff2',
      'favicon.svg': 'image/svg+xml',
    });
  });

  it('sobe as páginas dos lugares sem extensão, como HTML de cache curto, e o sitemap como XML', () => {
    const [page, sitemap] = planUploads(['cidade/fortaleza/index.html', 'sitemap.xml']);
    expect(page).toEqual({
      file: 'cidade/fortaleza/index.html',
      key: 'cidade/fortaleza',
      contentType: 'text/html; charset=utf-8',
      cacheControl: 'public, max-age=60',
    });
    expect(sitemap).toEqual({
      file: 'sitemap.xml',
      key: 'sitemap.xml',
      contentType: 'application/xml; charset=utf-8',
      cacheControl: 'public, max-age=60',
    });
  });

  it('sobe as páginas dos estados do mesmo jeito, sem extensão', () => {
    const [page] = planUploads(['estado/sao-paulo/index.html']);
    expect(page).toEqual({
      file: 'estado/sao-paulo/index.html',
      key: 'estado/sao-paulo',
      contentType: 'text/html; charset=utf-8',
      cacheControl: 'public, max-age=60',
    });
  });

  it('sobe as páginas das distribuidoras e das listagens sem extensão', () => {
    const uploads = planUploads(['distribuidora/enel-ce/index.html', 'distribuidoras/sao-paulo/index.html']);
    expect(uploads.map((u) => [u.key, u.contentType, u.cacheControl])).toEqual([
      ['distribuidora/enel-ce', 'text/html; charset=utf-8', 'public, max-age=60'],
      ['distribuidoras/sao-paulo', 'text/html; charset=utf-8', 'public, max-age=60'],
    ]);
  });

  it('a página de endereço que não existe sobe com o nome que a rede procura, como HTML de cache curto', () => {
    expect(planUploads(['404.html'])).toEqual([
      { file: '404.html', key: '404.html', contentType: 'text/html; charset=utf-8', cacheControl: 'public, max-age=60' },
    ]);
  });

  it('recusa arquivo de tipo desconhecido', () => {
    expect(() => planUploads(['assets/mapa.bin'])).toThrow('assets/mapa.bin');
  });

  it('aponta para a API de produção', () => {
    expect(API_URL).toBe('https://api.luzometro.com.br');
  });
});

describe('lotes do envio', () => {
  const files = [
    'index.html', 'llms.txt', 'robots.txt', 'sitemap.xml', 'dados/assistentes.json',
    'assets/index-Ab12.js', 'assets/mapa-Ef56.js', 'assets/index-Cd34.css',
    'cidade/fortaleza/index.html', 'cidade/sobral/index.html', 'direitos/index.html',
    'sem-luz/index.html', 'sem-luz/enel-ce/index.html',
  ];
  const uploads = planUploads(files);
  const batches = batchUploads(uploads);
  const keys = batches.map((batch) => batch.items.map((item) => item.key));

  it('cada lote tem um só tipo e um só cache, e nenhum arquivo falta nem se repete', () => {
    for (const { contentType, cacheControl, items } of batches) {
      expect(items.every((item) => item.contentType === contentType && item.cacheControl === cacheControl)).toBe(true);
    }
    expect(keys.flat().sort()).toEqual(uploads.map((upload) => upload.key).sort());
  });

  it('mantém a ordem: assets, depois páginas e dados, e o index.html sozinho no fim', () => {
    const lastAsset = keys.findLastIndex((batch) => batch.some((key) => key.startsWith('assets/')));
    const firstOther = keys.findIndex((batch) => batch.some((key) => !key.startsWith('assets/')));
    expect(lastAsset).toBeLessThan(firstOther);
    expect(keys.at(-1)).toEqual(['index.html']);
  });

  it('junta as páginas num lote só', () => {
    expect(keys).toContainEqual(['cidade/fortaleza', 'cidade/sobral', 'direitos', 'sem-luz']);
  });

  it('página que também é pasta (sem-luz) não divide o lote com as páginas de dentro dela', () => {
    expect(keys.find((batch) => batch.includes('sem-luz'))).not.toContain('sem-luz/enel-ce');
  });
});

describe('endereço da API gravado no build', () => {
  it('lê o valor que o Vite grava no objeto do ambiente, com crase', () => {
    const code = 'PROD:!0,SSR:!1,VITE_API_URL:`https://api.luzometro.com.br`}),t=1';
    expect(builtApiUrls(code)).toEqual(['https://api.luzometro.com.br']);
  });

  it('acusa o endereço local quando o .env.local vaza para o build', () => {
    const code = 'MODE:"production",VITE_API_URL:"http://127.0.0.1:8000"}';
    expect(builtApiUrls(code)).toEqual(['http://127.0.0.1:8000']);
  });

  it('ignora o endereço local que só aparece no exemplo de uma mensagem', () => {
    const code = 'Ni=`http://127.0.0.1:8000`;throw new Error(`Defina VITE_API_URL (por exemplo, ${Ni}).`)';
    expect(builtApiUrls(code)).toEqual([]);
  });

  it('junta repetições e mostra cada endereço uma vez', () => {
    const code = "VITE_API_URL:'https://a.example' VITE_API_URL:'https://a.example' VITE_API_URL:'https://b.example'";
    expect(builtApiUrls(code)).toEqual(['https://a.example', 'https://b.example']);
  });
});

describe('limpeza dos assets antigos', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  const remote = [
    { key: 'assets/index-Novo.js', lastModified: '2026-12-20T11:59:00Z' },
    { key: 'assets/index-Velho.js', lastModified: '2026-12-10T12:00:00Z' },
    { key: 'assets/index-Recente.js', lastModified: '2026-12-15T12:00:00Z' },
    { key: 'assets/index-Limite.css', lastModified: '2026-12-13T12:00:00Z' },
    { key: 'llms.txt', lastModified: '2026-01-01T00:00:00Z' },
  ];
  const built = ['index.html', 'llms.txt', 'assets/index-Novo.js'];

  it('apaga só os assets que saíram do build e têm 7 dias ou mais', () => {
    expect(staleAssets(remote, built, now)).toEqual(['assets/index-Limite.css', 'assets/index-Velho.js']);
  });

  it('nunca apaga o que está no build nem arquivos fora de assets/', () => {
    const stale = staleAssets(remote, built, now);
    expect(stale).not.toContain('assets/index-Novo.js');
    expect(stale).not.toContain('llms.txt');
  });

  it('sem nada no bucket, não apaga nada', () => {
    expect(staleAssets([], built, now)).toEqual([]);
  });
});
