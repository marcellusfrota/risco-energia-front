import { describe, expect, it } from 'vitest';
import { applianceTypes, fridge } from '../../../test/fixtures-solar.ts';
import { batteryCapacity, batteryHours, batteryUnits, daysWithoutSun } from './battery.ts';
import { outageKwh } from './consumption.ts';
import { commonHouse } from './house.ts';
import { itemOf } from './items.ts';

const house = commonHouse(applianceTypes);

describe('bateria', () => {
  it.each([
    [4, 'lithium', 1.884, 1], [6, 'lithium', 2.656, 1], [4, 'lead', 5.314, 2], [6, 'lead', 7.491, 2],
  ] as const)('%i horas, %s: %d kWh, %i de 5,12', (hours, chemistry, capacity, units) => {
    const needed = batteryCapacity(outageKwh(house, hours), chemistry);
    expect(needed).toBeCloseTo(capacity, 3);
    expect(batteryUnits(needed, 5.12)).toBe(units);
  });

  it.each([[4.46, 2.439], [4.13, 2.598], [6, 2], [1, 4]])('pior mês de %d: %d dias sem sol, sempre de 2 a 4', (worst, days) => {
    expect(daysWithoutSun(worst)).toBeCloseTo(days, 3);
  });

  it.each([[4.46, 'lithium', 38.99, 8], [4.13, 'lithium', 41.52, 9], [4.46, 'lead', 109.97, 22]] as const)(
    'sem a rede, pior mês de %d com %s: %d kWh, %i baterias',
    (worst, chemistry, capacity, units) => {
      const needed = batteryCapacity(10.2461 * daysWithoutSun(worst), chemistry);
      expect(needed).toBeCloseTo(capacity, 1);
      expect(batteryUnits(needed, 5.12)).toBe(units);
    },
  );

  it('quanto dura: 25 horas e meia no lítio, 13 no chumbo', () => {
    expect(batteryHours(house, 5.12, 'lithium')).toBeCloseTo(25.57, 1);
    expect(batteryHours(house, 2 * 5.12, 'lead')).toBeCloseTo(13.32, 1);
  });

  it('a bateria pedida para uma falta cobre pelo menos essa falta', () => {
    for (const hours of [0.5, 4, 12, 24, 30, 59.5]) {
      const capacity = batteryCapacity(outageKwh(house, hours), 'lithium');
      expect(batteryHours(house, capacity * 1.0001, 'lithium') ?? 0).toBeGreaterThanOrEqual(hours);
    }
  });

  it('nada marcado: não há duração', () => {
    expect(batteryHours([{ ...itemOf(fridge, 'a'), inOutage: false }], 5.12, 'lithium')).toBeNull();
    expect(batteryHours([], 5.12, 'lithium')).toBeNull();
  });
});
