import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planUploads } from './publish-plan.mjs';
import { renderPage } from './static-pages.mjs';

const html = readFileSync('index.html', 'utf8');
const readManifest = () => JSON.parse(readFileSync('public/site.webmanifest', 'utf8'));
const pngSize = (bytes) => [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
const LINK = '<link rel="manifest" href="/site.webmanifest" />';

describe('site instalável', () => {
  it('o manifesto traz o que o navegador pede para instalar', () => {
    expect(readManifest()).toMatchObject({
      id: '/', name: 'Luzômetro', short_name: 'Luzômetro', lang: 'pt-BR',
      start_url: '/', scope: '/', display: 'standalone', background_color: '#fbfaf7', theme_color: '#fbfaf7',
    });
  });

  it('cada ícone tem o tamanho que o manifesto anuncia, com 192, 512 e um para recorte', () => {
    const { icons } = readManifest();
    expect(icons.map(({ sizes, purpose }) => [sizes, purpose])).toEqual([
      ['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable'],
    ]);
    for (const icon of icons) {
      expect(icon.type).toBe('image/png');
      expect(pngSize(readFileSync(`public${icon.src}`)).join('x')).toBe(icon.sizes);
    }
  });

  it('o toque longo no ícone leva a "Estou sem luz"', () => {
    expect(readManifest().shortcuts).toMatchObject([{ name: 'Estou sem luz', url: '/#sem-luz' }]);
  });

  it('o cabeçalho aponta para o manifesto, também nas páginas estáticas', () => {
    expect(html).toContain(LINK);
    const summary = { heading: 'T', title: 'T', description: 'D', intro: [], paragraphs: [], link: { href: '/', text: 'x' } };
    expect(renderPage(html, { code: 'x', path: '/sem-luz', summary })).toContain(LINK);
  });

  it('a publicação envia o manifesto com o tipo certo e cache curto', () => {
    expect(planUploads(['site.webmanifest'])).toMatchObject([
      { key: 'site.webmanifest', contentType: 'application/manifest+json', cacheControl: 'public, max-age=60' },
    ]);
  });
});
