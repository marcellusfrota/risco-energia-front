import { describe, expect, it } from 'vitest';
import type { Circuit } from '../../models/municipality.ts';
import { fortalezaSide, sobralSide } from '../../../test/fixtures-compare.ts';
import { customerBand } from './customerBand.ts';

const hidden: Circuit = {
  code: 'X', hidden: true, customers: null, hours: null, interruptions: null, relevantDays: null, chances: { week: null, month: null },
};

describe('faixa de 8 de cada 10 consumidores', () => {
  it('vai do 10º ao 90º de cada 100 consumidores, e não do pior ao melhor circuito', () => {
    expect(customerBand(sobralSide.city.circuits)).toEqual({ low: 4.2, high: 13.7 });
    expect(customerBand(fortalezaSide.city.circuits)).toEqual({ low: 2.2, high: 7.8 });
  });

  it('não depende da ordem dos circuitos', () => {
    expect(customerBand([...fortalezaSide.city.circuits].reverse())).toEqual({ low: 2.2, high: 7.8 });
  });

  it('com menos de 5 circuitos com número, não diz nada; o oculto não conta', () => {
    const four = sobralSide.city.circuits.slice(0, 4);
    expect(customerBand(four)).toBeNull();
    expect(customerBand([...four, hidden])).toBeNull();
    expect(customerBand([])).toBeNull();
  });
});
