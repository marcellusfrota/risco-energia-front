import { describe, expect, it } from 'vitest';
import { basisText, sinceText } from './texts.ts';

const year = { label: 'novembro de 2025 a outubro de 2026', excludedLabel: null, months: 12 };
const cut = { label: 'janeiro a outubro de 2026', excludedLabel: 'setembro de 2026', months: 9 };
const ce = { code: 'ce', name: 'Ceará' };
const sp = { code: 'sp', name: 'São Paulo' };

describe('de onde vem o número', () => {
  it('cidade com muitas quedas fala só dela', () => {
    expect(basisText({ city: 'Fortaleza', records: 10_000, alone: false, state: ce, sheet: year }))
      .toBe('Com base nas quedas de Fortaleza em 12 meses.');
  });

  it('com menos de 10.000, conta também com as outras cidades do estado', () => {
    const expected = 'Com base nas quedas de Acarape e das outras cidades do Ceará em 12 meses.';
    expect(basisText({ city: 'Acarape', records: 9_999, alone: false, state: ce, sheet: year })).toBe(expected);
    expect(basisText({ city: 'Acarape', records: 0, alone: false, state: ce, sheet: year })).toBe(expected);
  });

  it('sem ficha, só com as do estado; período incompleto aparece por extenso', () => {
    expect(basisText({ city: 'Campinas', records: null, alone: false, state: sp, sheet: cut }))
      .toBe('Com base nas quedas das cidades de São Paulo, de janeiro a outubro de 2026, sem setembro.');
  });

  it('a única cidade do estado não tem outras com quem contar', () => {
    expect(basisText({ city: 'Brasília', records: 10, alone: true, state: { code: 'df', name: 'Distrito Federal' }, sheet: year }))
      .toBe('Com base nas quedas de Brasília em 12 meses.');
  });
});

describe('desde quando', () => {
  const at = (hour: number, minute = 0, day = 30) => new Date(2026, 11, day, hour, minute);
  it.each([
    [at(23, 0, 29), at(1), 'Sem luz há 2 horas, desde as 23h de ontem.'],
    [at(12), at(13, 20), 'Sem luz há 1 hora e 20 minutos, desde o meio-dia.'],
    [at(1), at(1), 'Sem luz há menos de 1 minuto, desde a 1h.'],
  ])('%s, às %s', (start, now, text) => {
    expect(sinceText(start, now)).toBe(text);
  });
});
