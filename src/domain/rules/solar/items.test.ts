import { describe, expect, it } from 'vitest';
import { applianceTypes, fridge, fridgeModels } from '../../../test/fixtures-solar.ts';
import { freeItem, hasAllDayChoice, itemOf, withModel } from './items.ts';
import { startingList } from './startingList.ts';

const typeOf = (id: string) => applianceTypes.find((t) => t.id === id) ?? fridge;

describe('linha da lista', () => {
  it('nasce com o uso e o consumo típicos do tipo', () => {
    expect(itemOf(typeOf('tv-43'), 'a')).toMatchObject({
      id: 'a', typeId: 'tv-43', name: 'TV de 43 polegadas', model: null, quantity: 1, usage: 'hours', use: 5, allDay: false, watts: 61, inOutage: true,
    });
    expect(itemOf(fridge, 'b')).toMatchObject({ usage: 'always', allDay: true, energyKwh: 25.15, watts: 120, motor: true, inOutage: true });
    expect(itemOf(typeOf('roteador'), 'c')).toMatchObject({ usage: 'hours', use: 24, allDay: true });
  });

  it('o que não é essencial entra sem ficar ligado na falta de luz', () => {
    expect(itemOf(typeOf('ar-9000'), 'a').inOutage).toBe(false);
    expect(itemOf(typeOf('chuveiro'), 'b').inOutage).toBe(false);
  });

  it('o modelo troca o valor e o nome, na unidade do grupo', () => {
    const [b, a] = fridgeModels.items;
    const chosen = withModel(itemOf(fridge, 'x'), b ?? null, 'kwh_month', fridge);
    expect(chosen).toMatchObject({ energyKwh: 40, watts: 120, model: 'Marca B Gelo 400, 400 L' });
    const tv = withModel(itemOf(typeOf('tv-43'), 'y'), { ...(a ?? fridgeModels.items[0]), brand: 'M', model: 'T', size: null, value: 77 }, 'w', typeOf('tv-43'));
    expect(tv).toMatchObject({ watts: 77, energyKwh: null, model: 'M T' });
  });

  it('desistir do modelo volta ao valor típico', () => {
    const chosen = withModel(itemOf(fridge, 'x'), fridgeModels.items[0] ?? null, 'kwh_month', fridge);
    expect(withModel(chosen, null, 'kwh_month', fridge)).toEqual(itemOf(fridge, 'x'));
  });

  it('aparelho fora da lista: por horas de uso ou pelo consumo do mês', () => {
    expect(freeItem('a', { name: 'Bomba', watts: 370, hours: 2, monthlyKwh: null, motor: true })).toMatchObject({
      typeId: null, name: 'Bomba', usage: 'hours', use: 2, allDay: false, watts: 370, energyKwh: null, motor: true, inOutage: false,
    });
    expect(freeItem('b', { name: 'Adega', watts: 70, hours: null, monthlyKwh: 18, motor: false })).toMatchObject({
      usage: 'always', allDay: true, energyKwh: 18, watts: 70,
    });
    expect(freeItem('c', { name: 'Câmera', watts: 5, hours: 24, monthlyKwh: null, motor: false }).allDay).toBe(true);
  });

  it('só o que se conta em horas pode ficar ligado o dia todo; o consumo do mês que a pessoa informou não muda', () => {
    const able = (id: string) => hasAllDayChoice(itemOf(typeOf(id), id));
    expect(['geladeira-duplex', 'tv-43', 'roteador', 'micro-ondas', 'lavadora'].map(able)).toEqual([true, true, true, false, false]);
    expect(hasAllDayChoice(freeItem('a', { name: 'Bomba', watts: 370, hours: 2, monthlyKwh: null, motor: true }))).toBe(true);
    expect(hasAllDayChoice(freeItem('b', { name: 'Adega', watts: 70, hours: null, monthlyKwh: 18, motor: false }))).toBe(false);
  });
});

describe('lista com que a página abre', () => {
  it('geladeira, ar-condicionado e TV; só a geladeira fica ligada o dia todo', () => {
    const list = startingList(applianceTypes);
    expect(list.map((i) => [i.typeId, i.quantity, i.allDay, i.inOutage])).toEqual([
      ['geladeira-duplex', 1, true, true], ['ar-9000', 1, false, false], ['tv-43', 1, false, true],
    ]);
    expect(new Set(list.map((i) => i.id)).size).toBe(3);
  });

  it('tipo que saiu da lista publicada fica de fora, sem derrubar a página', () => {
    expect(startingList([fridge]).map((i) => i.typeId)).toEqual(['geladeira-duplex']);
  });
});
