import { describe, expect, it } from 'vitest';
import {
  brasiliaSide, cacapavaSide, evenly, fortalezaSide, saoPauloSide, sobralSide, SP_MONTHS, withCity,
} from '../../../test/fixtures-compare.ts';
import { compareCities } from './comparison.ts';
import type { CitySide } from './side.ts';

function compare(first: CitySide, second: CitySide) {
  const comparison = compareCities(first, second);
  if (comparison === null) throw new Error('Sem comparação.');
  return comparison;
}

const rowsOf = (first: CitySide, second: CitySide) => compare(first, second).rows.map(({ label, values }) => [label, ...values]);
const FEW_OUTAGES = 'Poucas quedas para dizer';
const FEW_CIRCUITS = 'Poucos circuitos para dizer';

describe('duas cidades do mesmo estado', () => {
  it('Sobral e Fortaleza, linha por linha', () => {
    expect(compare(sobralSide, fortalezaSide)).toEqual({
      names: ['Sobral', 'Fortaleza'],
      title: 'Fortaleza ficou menos tempo sem luz que Sobral',
      note: 'Uma diferença desse tamanho se manteve no ano seguinte em cerca de 7 de cada 10 comparações.',
      bars: {
        title: 'Horas sem luz por consumidor, de novembro de 2025 a outubro de 2026',
        note: null,
        rows: [
          { name: 'Sobral', text: '8,9 horas', share: 1 },
          { name: 'Fortaleza', text: '4,9 horas', share: expect.closeTo(0.5506, 3) as number },
        ],
      },
      rows: [
        { label: 'Quantas vezes faltou luz', values: ['6,5', '3,6'] },
        { label: '9 de cada 10 quedas voltaram em', values: ['até 3h17', 'até 3h44'] },
        { label: '8 de cada 10 consumidores ficaram sem luz', values: ['entre 4,2 e 13,7 horas', 'entre 2,2 e 7,8 horas'] },
      ],
      causes: [
        { label: 'Problemas na própria rede', values: ['53%', '50%'] },
        { label: 'Natureza', values: ['34%', '31%'] },
        { label: 'Ações de terceiros', values: ['9%', '15%'] },
        { label: 'Outras causas', values: ['5%', '4%'] },
      ],
    });
  });

  it('na ordem trocada, os números trocam de lugar e o veredito é o mesmo', () => {
    const swapped = compare(fortalezaSide, sobralSide);
    expect(swapped.title).toBe('Fortaleza ficou menos tempo sem luz que Sobral');
    expect(swapped.bars.rows.map((row) => row.text)).toEqual(['4,9 horas', '8,9 horas']);
    expect(swapped.rows[0]?.values).toEqual(['3,6', '6,5']);
  });

  it('com menos de 20% de diferença, não aponta uma cidade', () => {
    const close = compare(sobralSide, withCity(fortalezaSide, { monthlyHours: sobralSide.city.monthlyHours }));
    expect(close.title).toBe('As duas ficaram quase o mesmo tempo sem luz');
    expect(close.note).toBe('Com uma diferença pequena assim, a ordem pode trocar no ano seguinte.');
  });

  it('com o dobro ou mais, a diferença costuma se manter', () => {
    const zero = (fortalezaSide.city.monthlyHours ?? []).map(({ month }) => ({ month, hours: 0 }));
    const large = compare(sobralSide, withCity(fortalezaSide, { monthlyHours: zero }));
    expect(large.note).toBe('Uma diferença desse tamanho se manteve no ano seguinte em cerca de 9 de cada 10 comparações.');
    expect(large.bars.rows.map(({ text, share }) => [text, share])).toEqual([['8,9 horas', 1], ['0,0 horas', 0]]);
  });

  it('sem tempo de volta ou com poucos circuitos, diz isso na coluna da cidade; sem nenhuma das duas, a linha some', () => {
    const small = withCity(fortalezaSide, { duration: null, circuits: fortalezaSide.city.circuits.slice(0, 3) });
    expect(rowsOf(sobralSide, small).slice(1)).toEqual([
      ['9 de cada 10 quedas voltaram em', 'até 3h17', FEW_OUTAGES],
      ['8 de cada 10 consumidores ficaram sem luz', 'entre 4,2 e 13,7 horas', FEW_CIRCUITS],
    ]);
    expect(rowsOf(small, { ...small, city: { ...small.city, code: '1' } })).toEqual([['Quantas vezes faltou luz', '3,6', '3,6']]);
  });

  it('uma faixa de um número só não vira "entre 4,0 e 4,0"', () => {
    const flat = fortalezaSide.city.circuits.map((circuit) => ({ ...circuit, hours: 4.01 }));
    expect(rowsOf(sobralSide, withCity(fortalezaSide, { circuits: flat }))[2]).toEqual([
      '8 de cada 10 consumidores ficaram sem luz', 'entre 4,2 e 13,7 horas', 'cerca de 4,0 horas',
    ]);
  });

  it('cidade sem horas no período não tem causas para mostrar', () => {
    const none = withCity(fortalezaSide, { causeShares: [0, 0, 0, 0] });
    expect(compare(sobralSide, none).causes).toEqual([]);
    expect(compare(none, sobralSide).causes).toEqual([]);
  });
});

describe('duas cidades de estados diferentes', () => {
  it('Fortaleza e São Paulo: só os meses comuns, sem as linhas que dependem do mesmo período', () => {
    const { bars, rows, title, causes } = compare(fortalezaSide, saoPauloSide);
    expect(title).toBe('As duas ficaram quase o mesmo tempo sem luz');
    expect(bars.title).toBe('Horas sem luz por consumidor, de janeiro a outubro de 2026, sem setembro');
    expect(bars.note).toBe('Aqui entram só os meses que as duas cidades têm.');
    expect(bars.rows.map((row) => row.text)).toEqual(['4,0 horas', '5,0 horas']);
    expect(rows.map((row) => row.label)).toEqual(['9 de cada 10 quedas voltaram em']);
    expect(causes).toHaveLength(4);
  });

  it('com os mesmos meses (Ceará e Distrito Federal), mostra a faixa dos consumidores e não conta as vezes', () => {
    const five = withCity(brasiliaSide, { circuits: fortalezaSide.city.circuits });
    const { bars, rows } = compare(sobralSide, five);
    expect(bars.note).toBeNull();
    expect(rows.map((row) => row.label)).toEqual(['9 de cada 10 quedas voltaram em', '8 de cada 10 consumidores ficaram sem luz']);
  });

  it('cidades de mesmo nome levam a sigla do estado', () => {
    const { names, title, bars } = compare(sobralSide, withCity(cacapavaSide, { name: 'Sobral', monthlyHours: evenly(SP_MONTHS, 2) }));
    expect(names).toEqual(['Sobral (CE)', 'Sobral (SP)']);
    expect(title).toBe('Sobral (SP) ficou menos tempo sem luz que Sobral (CE)');
    expect(bars.rows.map((row) => row.name)).toEqual(names);
  });
});

it('sem os mesmos meses nos dados guardados, não há comparação', () => {
  expect(compareCities(sobralSide, withCity(saoPauloSide, { monthlyHours: null }))).toBeNull();
});
