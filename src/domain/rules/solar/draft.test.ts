import { describe, expect, it } from 'vitest';
import { commonHouse, fridge } from '../../../test/fixtures-solar.ts';
import { type Draft, EMPTY_DRAFT, readDraft } from './draft.ts';
import { freeItem, itemOf } from './items.ts';

const free = freeItem('n2', { name: 'Bomba', watts: 370, hours: 2, monthlyKwh: null, motor: true });
const draft: Draft = {
  ...EMPTY_DRAFT, city: '2304400', distributor: 'enel_ce', items: [itemOf(fridge, 'n1', 2), free], ownPrice: 0.95, budget: 20_000,
  settings: { ...EMPTY_DRAFT.settings, mode: 'offGrid', chemistry: 'lead', outageHours: 6 },
};
const stored = (change: object) => JSON.parse(JSON.stringify({ ...draft, ...change })) as unknown;
const item = (change: object) => stored({ items: [{ ...free, ...change }, free] });

describe('leitura da lista guardada no aparelho', () => {
  it('devolve o que foi guardado', () => {
    expect(readDraft(stored({}))).toEqual(draft);
    expect(readDraft(JSON.parse(JSON.stringify(EMPTY_DRAFT)))).toEqual(EMPTY_DRAFT);
  });

  it('a casa comum inteira vai e volta', () => {
    expect(readDraft(stored({ items: commonHouse }))?.items).toEqual(commonHouse);
  });

  it.each([null, undefined, 'x', 3, [], {}, { version: 0 }, { version: 2 }])('%j não é uma lista nossa', (raw) => {
    expect(readDraft(raw)).toBeNull();
  });

  it.each([
    { quantity: 0 }, { quantity: 100 }, { quantity: 1.5 }, { use: 25 }, { use: -1 }, { use: null }, { watts: 30_000 }, { watts: '370' },
    { usage: 'sempre' }, { name: '' }, { name: 7 }, { inOutage: 'sim' }, { energyKwh: -2 }, { id: 4 },
    { allDay: 'sim' }, { allDay: undefined }, { allDay: true, usage: 'minutes' }, { allDay: true, usage: 'washes' },
  ])('linha com %j sai, e o resto fica', (change) => {
    expect(readDraft(item(change))?.items).toEqual([free]);
  });

  it('lista em que nada se aproveita, de uma versão antiga: vale a do começo; a que a pessoa esvaziou continua vazia', () => {
    // Quem guardou antes de haver "Ligado o dia todo" não tem o campo.
    const old = { ...free, allDay: undefined };
    expect(readDraft(stored({ items: [old, { ...old, id: 'n3' }] }))).toMatchObject({ city: '2304400', items: null });
    expect(readDraft(stored({ items: [] }))?.items).toEqual([]);
  });

  it('linhas repetidas não entram duas vezes', () => {
    expect(readDraft(stored({ items: [free, free] }))?.items).toEqual([free]);
  });

  it('ajuste, preço ou orçamento estragado volta ao padrão', () => {
    const broken = readDraft(stored({ settings: { mode: 'solar', panelWatts: -4, chemistry: null, outageHours: 'x' }, ownPrice: 80, budget: 'muito' }));
    expect(broken?.settings).toEqual(EMPTY_DRAFT.settings);
    expect([broken?.ownPrice, broken?.budget]).toEqual([null, null]);
    expect(readDraft(stored({ settings: null }))?.settings).toEqual(EMPTY_DRAFT.settings);
  });

  it('cidade ou distribuidora com formato errado é esquecida', () => {
    expect(readDraft(stored({ city: '23', distributor: '<b>' }))).toMatchObject({ city: null, distributor: null });
  });
});
