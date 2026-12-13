import { describe, expect, it } from 'vitest';
import { API_URL, builtApiUrls, planUploads } from './publish-plan.mjs';

describe('envio do front ao S3', () => {
  it('manda os assets primeiro e o index.html por último', () => {
    const keys = planUploads(['index.html', 'favicon.svg', 'assets/index-Cd34.css', 'assets/index-Ab12.js']).map(
      (upload) => upload.key,
    );
    expect(keys).toEqual(['assets/index-Ab12.js', 'assets/index-Cd34.css', 'favicon.svg', 'index.html']);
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

  it('recusa arquivo de tipo desconhecido', () => {
    expect(() => planUploads(['assets/mapa.bin'])).toThrow('assets/mapa.bin');
  });

  it('aponta para a API de produção', () => {
    expect(API_URL).toBe('https://api.luzometro.com.br');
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
