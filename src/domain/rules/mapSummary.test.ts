import { describe, expect, it } from 'vitest';
import type { MunicipalitySummary } from '../models/municipality.ts';
import { mapSummary } from './mapSummary.ts';

const city = (name: string, hours: number | null): MunicipalitySummary => ({
  code: name, name, customers: 100, hours, position: 1, chances: { week: null, month: null }, distributors: [],
});

describe('resumo do mapa', () => {
  it('mediana e as cidades com mais e menos horas, sem as que não têm número', () => {
    const cities = [city('A', 10), city('B', 30), city('C', 5), city('D', 20), city('E', null)];
    expect(mapSummary(cities, 2)).toEqual({
      median: 15,
      most: ['B', 'D'],
      least: ['C', 'A'],
      listed: 4,
    });
  });

  it('empate nas horas: ordem alfabética', () => {
    const cities = [city('Zeta', 10), city('Alfa', 10), city('Beta', 1)];
    expect(mapSummary(cities, 2).most).toEqual(['Alfa', 'Zeta']);
  });

  it('sem cidades com número, sem mediana', () => {
    expect(mapSummary([city('A', null)], 5)).toEqual({ median: null, most: [], least: [], listed: 0 });
  });
});
