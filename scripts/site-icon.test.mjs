import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planUploads } from './publish-plan.mjs';

const html = readFileSync('index.html', 'utf8');
const publicFile = (name) => readFileSync(`public/${name}`);
/** Largura e altura gravadas no cabeçalho de um PNG. */
const pngSize = (bytes) => [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];

describe('ícone do site', () => {
  it('o cabeçalho aponta para o SVG, o ICO e o ícone do iPhone, em endereço absoluto (vale nas páginas dos lugares)', () => {
    expect(html).toContain('<link rel="icon" href="/favicon.ico" sizes="48x48" />');
    expect(html).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any" />');
    expect(html).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />');
  });

  it('o ICO traz 16, 32 e 48 px, cada um com a imagem do tamanho que anuncia', () => {
    const ico = publicFile('favicon.ico');
    expect([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([0, 1, 3]);
    const images = [0, 1, 2].map((index) => {
      const entry = 6 + index * 16;
      const start = ico.readUInt32LE(entry + 12);
      return [ico[entry], ...pngSize(ico.subarray(start, start + ico.readUInt32LE(entry + 8)))];
    });
    expect(images).toEqual([[16, 16, 16], [32, 32, 32], [48, 48, 48]]);
  });

  it('o ícone do iPhone tem 180 px e o SVG é quadrado', () => {
    expect(pngSize(publicFile('apple-touch-icon.png'))).toEqual([180, 180]);
    expect(publicFile('favicon.svg').toString()).toContain('viewBox="0 0 24 24"');
  });

  it('a publicação envia cada um com o tipo certo', () => {
    const types = planUploads(['favicon.svg', 'favicon.ico', 'apple-touch-icon.png']).map((upload) => [upload.key, upload.contentType]);
    expect(types).toEqual([
      ['apple-touch-icon.png', 'image/png'], ['favicon.ico', 'image/x-icon'], ['favicon.svg', 'image/svg+xml'],
    ]);
  });
});
