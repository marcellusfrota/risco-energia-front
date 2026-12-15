import { describe, expect, it } from 'vitest';
import { svgToGeometry } from './malha-svg.mjs';

const SVG =
  '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="-41.4 2.7 4.1 5.0">' +
  '<g id="UF23MU" transform="scale(0.0001,-0.0001)">' +
  '<path id="2300101" d="M-390782,-74220l1083,-53Z" /><path id="2300150" d="M-386869,-42871l345,409Z" />' +
  '</g></svg>';

const NAMES = [
  { id: 2300150, nome: 'Acarape' },
  { id: 2300101, nome: 'Abaiara' },
];

describe('malha do IBGE para o mapa', () => {
  it('guarda a caixa, a escala e um caminho por município, com o nome', () => {
    expect(svgToGeometry(SVG, NAMES)).toEqual({
      viewBox: '-41.4 2.7 4.1 5.0',
      transform: 'scale(0.0001,-0.0001)',
      municipalities: [
        { code: '2300101', name: 'Abaiara', d: 'M-390782,-74220l1083,-53Z' },
        { code: '2300150', name: 'Acarape', d: 'M-386869,-42871l345,409Z' },
      ],
    });
  });

  it('para com erro se um município da malha não tiver nome', () => {
    expect(() => svgToGeometry(SVG, NAMES.slice(0, 1))).toThrow('2300101');
  });

  it('para com erro se o SVG não tiver caminhos', () => {
    expect(() => svgToGeometry('<svg viewBox="0 0 1 1"><g transform="scale(1)"></g></svg>', NAMES)).toThrow('nenhum');
  });
});
