import { describe, expect, it } from 'vitest';
import { commonHouse } from '../../../test/fixtures-solar.ts';
import { gridInverterKw, offGridInverterKw } from './inverter.ts';

const house = commonHouse;

describe('inversor', () => {
  it('sem a rede, aguenta tudo ligado ao mesmo tempo: 4,1 kW', () => {
    expect(offGridInverterKw(house)).toBe(4.1);
  });

  it('com a rede, o maior entre o que fica ligado e 0,75 dos painéis', () => {
    expect(gridInverterKw(house, 2.75)).toBe(2.1);
    expect(gridInverterKw(house.map((i) => ({ ...i, inOutage: true })), 2.75)).toBe(4.1);
  });

  it('nada marcado: só os painéis contam', () => {
    expect(gridInverterKw(house.map((i) => ({ ...i, inOutage: false })), 4)).toBe(3);
  });
});
