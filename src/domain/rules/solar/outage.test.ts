import { describe, expect, it } from 'vitest';
import type { OutageDuration } from '../../models/duration.ts';
import { blankHours, outageBasis, outageSentence } from './outage.ts';

const lasting = (minutes: number): OutageDuration => ({
  records: 1000, bandShares: [0.6, 0.3, 0.07, 0.03], coversNinetyPercentMinutes: minutes, worstDayShare: 0.1,
});
const place = { city: 'Aratuba', stateIn: 'no Ceará' };
const battery = { capacityKwh: 1.884, units: 1 };

describe('horas sem luz que a bateria precisa cobrir', () => {
  it('as da cidade, para cima, de meia em meia hora', () => {
    expect(outageBasis({ own: null, city: lasting(224), state: lasting(288) })).toEqual({ hours: 4, source: 'city' });
    expect(outageBasis({ own: null, city: lasting(241), state: null })).toEqual({ hours: 4.5, source: 'city' });
  });

  it('sem o número da cidade, as do estado; sem nenhum, quatro horas', () => {
    expect(outageBasis({ own: null, city: null, state: lasting(288) })).toEqual({ hours: 5, source: 'state' });
    expect(outageBasis({ own: null, city: null, state: null })).toEqual({ hours: 4, source: 'default' });
  });

  it('as que a pessoa escolheu valem mais que tudo', () => {
    expect(outageBasis({ own: 8, city: lasting(224), state: null })).toEqual({ hours: 8, source: 'own' });
  });

  it('cidade com quedas muito longas mostra o número exato, até o limite da calculadora', () => {
    expect(outageBasis({ own: null, city: lasting(3549), state: null }).hours).toBe(59.5);
    expect(outageBasis({ own: null, city: lasting(9000), state: null }).hours).toBe(72);
  });
});

describe('o que vale com o campo das horas em branco', () => {
  it('diz o número e de onde ele vem', () => {
    expect(blankHours({ hours: 4, source: 'city' }, { ...place, city: 'Fortaleza' })).toBe(
      'Em branco, usamos 4 horas: em Fortaleza, 9 de cada 10 quedas acabam até aí.',
    );
    expect(blankHours({ hours: 5, source: 'state' }, place)).toBe('Em branco, usamos 5 horas: no Ceará, 9 de cada 10 quedas acabam até aí.');
    expect(blankHours({ hours: 4, source: 'default' }, place)).toBe('Em branco, usamos 4 horas.');
  });

  it('acima de 12 horas, fala como a página do tempo sem luz', () => {
    expect(blankHours({ hours: 15, source: 'city' }, place)).toBe('Em branco, usamos 15 horas: em Aratuba, mais de 1 em cada 10 quedas passa de 12 horas.');
    expect(blankHours({ hours: 12, source: 'city' }, place)).toBe('Em branco, usamos 12 horas: em Aratuba, 9 de cada 10 quedas acabam até aí.');
  });

  it('sem cidade, diz de onde o número virá', () => {
    expect(blankHours({ hours: 4, source: 'default' }, null)).toBe('Em branco, vale o tempo que a luz costuma faltar na sua cidade.');
  });
});

describe('frase das horas sem luz', () => {
  it('diz de onde veio o número e a bateria que bastaria', () => {
    expect(outageSentence({ hours: 4, source: 'city' }, { ...place, city: 'Fortaleza' }, battery)).toBe(
      'Em Fortaleza, 9 de cada 10 quedas acabam em até 4 horas. Para isso, bastaria uma bateria de 1,9 kWh.',
    );
    expect(outageSentence({ hours: 5, source: 'state' }, place, battery)).toBe(
      'Aratuba não tem um número próprio. No Ceará, 9 de cada 10 quedas acabam em até 5 horas. Para isso, bastaria uma bateria de 1,9 kWh.',
    );
    expect(outageSentence({ hours: 8, source: 'own' }, place, battery)).toBe(
      'Você quer aguentar 8 horas sem luz. Para isso, bastaria uma bateria de 1,9 kWh.',
    );
    expect(outageSentence({ hours: 4, source: 'default' }, place, battery)).toBe(
      'Não temos o tempo das quedas daqui, e a conta usa 4 horas. Você pode mudar no passo Equipamentos. Para isso, bastaria uma bateria de 1,9 kWh.',
    );
  });

  it('acima de 12 horas, diz isso e o número que a conta usa', () => {
    expect(outageSentence({ hours: 15.5, source: 'city' }, place, battery)).toBe(
      'Em Aratuba, mais de 1 em cada 10 quedas passa de 12 horas. A conta usa 15 horas e meia. Para isso, bastaria uma bateria de 1,9 kWh.',
    );
    expect(outageSentence({ hours: 15, source: 'own' }, place, null)).toBe('Você quer aguentar 15 horas sem luz.');
  });

  it('horas quebradas que a pessoa digitou aparecem como ela digitou', () => {
    expect(outageSentence({ hours: 1.25, source: 'own' }, place, null)).toBe('Você quer aguentar 1,25 horas sem luz.');
    expect(outageSentence({ hours: 1.5, source: 'own' }, place, null)).toBe('Você quer aguentar 1 hora e meia sem luz.');
  });

  it('com mais de uma bateria, diz a capacidade; sem bateria, só o tempo', () => {
    expect(outageSentence({ hours: 4, source: 'city' }, place, { capacityKwh: 7.31, units: 2 })).toBe(
      'Em Aratuba, 9 de cada 10 quedas acabam em até 4 horas. Para isso, é preciso ter 7,4 kWh de bateria.',
    );
    expect(outageSentence({ hours: 4, source: 'city' }, place, null)).toBe('Em Aratuba, 9 de cada 10 quedas acabam em até 4 horas.');
  });
});
