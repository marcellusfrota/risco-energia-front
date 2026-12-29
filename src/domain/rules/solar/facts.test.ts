import { describe, expect, it } from 'vitest';
import { applianceTypes, enelCeTariff, fortalezaSun } from '../../../test/fixtures-solar.ts';
import { billNote, summaryParts, systemFacts } from './facts.ts';
import { commonHouse } from './house.ts';
import type { Item } from './items.ts';
import { solarResult, type SolarInput } from './result.ts';
import { DEFAULT_SETTINGS, type Settings } from './settings.ts';

const items = commonHouse(applianceTypes);
const input = (change: Partial<SolarInput> = {}): SolarInput => ({
  items, sun: fortalezaSun, price: enelCeTariff.full, tariff: enelCeTariff, outageHours: 4, settings: DEFAULT_SETTINGS, year: 2027, ...change,
});
const texts = (change: Partial<SolarInput> = {}) => {
  const data = input(change);
  const result = solarResult(data);
  if (result === null) throw new Error('a lista tem consumo');
  return systemFacts(result, data).map(({ value, detail }) => `${value}: ${detail}`);
};
const settings = (change: Partial<Settings>) => ({ settings: { ...DEFAULT_SETTINGS, ...change } });
const only = (id: string, change: Partial<Item> = {}) => ({ items: items.filter((i) => i.id === id).map((i) => ({ ...i, ...change })) });

describe('o sistema, em frases', () => {
  it('com a rede da rua', () => {
    expect(texts()).toEqual([
      '5 painéis de 550 W: geram, na média do ano, o que a casa consome',
      'De R$ 21 a R$ 106 por mês: sua conta em 2027, em vez de R$ 216',
      '1 bateria de 5,12 kWh: dura cerca de 25 horas com o que você marcou',
      'Inversor híbrido a partir de 2,1 kW: recebe a rede, os painéis e a bateria',
    ]);
  });

  it('sem a rede da rua, não há conta com painéis', () => {
    expect(texts(settings({ mode: 'offGrid' }))).toEqual([
      '8 painéis de 550 W: dão conta da casa até no mês com menos sol',
      '8 baterias de 5,12 kWh: aguentam cerca de 2 dias e meio com pouco sol',
      'Inversor off-grid a partir de 4,1 kW: liga tudo da lista ao mesmo tempo',
    ]);
  });

  it('nada marcado para ficar ligado: sem bateria, e diz por quê', () => {
    expect(texts({ items: items.map((item) => ({ ...item, inOutage: false })) })[2]).toBe(
      'Sem bateria: nada está marcado para ficar ligado quando falta luz',
    );
  });

  it('um painel só, e várias baterias', () => {
    const [panels] = texts(only('lampada-led', { quantity: 20 }));
    expect(panels).toBe('1 painel de 550 W: gera, na média do ano, o que a casa consome');
    expect(texts(settings({ batteryKwh: 1 }))[2]).toMatch(/^2 baterias de 1 kWh: duram cerca de/);
  });

  it('sem cidade, não há sistema; sem preço, some a linha da conta', () => {
    expect(texts({ sun: null })).toEqual([]);
    expect(texts({ price: null })).toHaveLength(3);
  });
});

describe('por que falta a conta com painéis', () => {
  const note = (change: Partial<SolarInput> = {}) => {
    const data = input(change);
    return billNote(solarResult(data), data);
  };

  it('nada a dizer quando ela aparece, quando falta o preço ou sem a rede', () => {
    expect(note()).toBeNull();
    expect(note({ price: null })).toBeNull();
    expect(note({ ...settings({ mode: 'offGrid' }), year: 2029 })).toBeNull();
  });

  it('consumo até o mínimo', () => {
    expect(note(only('lampada-led'))).toBe('O seu consumo não passa do mínimo cobrado na conta de luz. Os painéis não baixariam o valor.');
  });

  it('ano sem regra', () => {
    expect(note({ year: 2029 })).toBe('A regra de 2029 para quem tem painéis ainda não foi definida. Por isso, a conta com painéis não aparece.');
  });

  it('encargo do ano ainda não publicado: usa o último e avisa', () => {
    expect(note({ year: 2028 })).toBe('O encargo de 2028 ainda não estava publicado quando fizemos esta conta. Ela usa o de 2027.');
  });

  it('preço da conta da pessoa, sem o da ANEEL', () => {
    expect(note({ price: 0.95, tariff: null })).toBe('Sem o preço da ANEEL, não dá para estimar a conta com painéis.');
  });
});

describe('resumo que acompanha a lista', () => {
  it('consumo, gasto e o tamanho do sistema', () => {
    expect(summaryParts(solarResult(input()))).toEqual(['307 kWh por mês', 'R$ 216 por mês', '5 painéis', '1 bateria']);
    expect(summaryParts(solarResult(input({ sun: null, price: null })))).toEqual(['307 kWh por mês']);
    expect(summaryParts(null)).toEqual([]);
  });
});
