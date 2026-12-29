import { describe, expect, it } from 'vitest';
import { commonHouse, fridge, fridgeModels } from '../../../test/fixtures-solar.ts';
import { type Draft, EMPTY_DRAFT } from './draft.ts';
import { type DraftAction, reduceDraft } from './draftActions.ts';
import { MAX_ITEMS } from './limits.ts';

const house = commonHouse;
const run = (...actions: DraftAction[]): Draft => actions.reduce((draft, action) => reduceDraft(draft, action, house), EMPTY_DRAFT);
const line = (draft: Draft, id: string) => draft.items?.find((i) => i.id === id);

describe('mudanças na lista', () => {
  it('a primeira mudança parte da lista com que a página abre', () => {
    const draft = run({ type: 'quantity', id: 'lampada-led', value: 10 });
    expect(draft.items).toHaveLength(10);
    expect(line(draft, 'lampada-led')?.quantity).toBe(10);
  });

  it('quantidade e uso ficam nos limites; a quantidade é inteira', () => {
    const draft = run(
      { type: 'quantity', id: 'tv-43', value: 500 }, { type: 'quantity', id: 'ferro', value: 0 }, { type: 'quantity', id: 'notebook', value: 2.7 },
      { type: 'use', id: 'tv-43', value: 30 }, { type: 'use', id: 'micro-ondas', value: 5000 }, { type: 'use', id: 'lavadora', value: -3 },
    );
    expect([line(draft, 'tv-43')?.quantity, line(draft, 'ferro')?.quantity, line(draft, 'notebook')?.quantity]).toEqual([99, 1, 2]);
    expect([line(draft, 'tv-43')?.use, line(draft, 'micro-ondas')?.use, line(draft, 'lavadora')?.use]).toEqual([24, 1440, 0]);
  });

  it('marca, desmarca e remove', () => {
    const draft = run({ type: 'inOutage', id: 'ar-9000', value: true }, { type: 'remove', id: 'ferro' });
    expect(line(draft, 'ar-9000')?.inOutage).toBe(true);
    expect(line(draft, 'ferro')).toBeUndefined();
    expect(draft.items).toHaveLength(9);
  });

  it('ligado o dia todo: liga, desliga e volta às horas de antes', () => {
    const on = run({ type: 'allDay', id: 'tv-43', value: true });
    expect(line(on, 'tv-43')).toMatchObject({ allDay: true, use: 5 });
    expect(line(reduceDraft(on, { type: 'allDay', id: 'tv-43', value: false }, house), 'tv-43')).toMatchObject({ allDay: false, use: 5 });
    const fridgeOff = run({ type: 'allDay', id: 'geladeira-duplex', value: false }, { type: 'use', id: 'geladeira-duplex', value: 10 });
    expect(line(fridgeOff, 'geladeira-duplex')).toMatchObject({ allDay: false, use: 10 });
  });

  it('o que se conta em minutos ou lavagens não fica ligado o dia todo', () => {
    expect(line(run({ type: 'allDay', id: 'micro-ondas', value: true }), 'micro-ondas')?.allDay).toBe(false);
    expect(line(run({ type: 'allDay', id: 'lavadora', value: true }), 'lavadora')?.allDay).toBe(false);
  });

  it('remover tudo deixa a lista vazia, e não a do começo de novo', () => {
    expect(run(...house.map((i): DraftAction => ({ type: 'remove', id: i.id }))).items).toEqual([]);
  });

  it('o mesmo aparelho pode entrar duas vezes, em linhas separadas', () => {
    const draft = run({ type: 'add', appliance: fridge }, { type: 'add', appliance: fridge });
    expect(draft.items?.filter((i) => i.typeId === fridge.id)).toHaveLength(3);
    expect(new Set(draft.items?.map((i) => i.id)).size).toBe(12);
  });

  it('linha nova nunca repete o nome interno de uma que ainda existe', () => {
    const draft = run({ type: 'add', appliance: fridge }, { type: 'add', appliance: fridge }, { type: 'remove', id: 'n1' }, { type: 'add', appliance: fridge });
    expect(new Set(draft.items?.map((i) => i.id)).size).toBe(draft.items?.length);
  });

  it('aparelho fora da lista e modelo escolhido', () => {
    const draft = run(
      { type: 'addFree', appliance: { name: 'Bomba', watts: 370, hours: 2, monthlyKwh: null, motor: true } },
      { type: 'model', id: 'geladeira-duplex', model: fridgeModels.items[0] ?? null, unit: 'kwh_month', appliance: fridge },
    );
    expect(draft.items?.at(-1)).toMatchObject({ name: 'Bomba', typeId: null });
    expect(line(draft, 'geladeira-duplex')).toMatchObject({ energyKwh: 40, model: 'Marca B Gelo 400, 400 L' });
  });

  it('para de aceitar linhas no limite', () => {
    const many = Array.from({ length: 80 }, (): DraftAction => ({ type: 'add', appliance: fridge }));
    expect(run(...many).items).toHaveLength(MAX_ITEMS);
  });

  it('trocar de cidade esquece a distribuidora e o preço próprio', () => {
    const draft = run(
      { type: 'city', code: '3509502' }, { type: 'distributor', code: 'cpfl_paulista' }, { type: 'ownPrice', value: 0.9 }, { type: 'city', code: '2304400' },
    );
    expect(draft).toMatchObject({ city: '2304400', distributor: null, ownPrice: null });
    // A mesma cidade de novo não apaga nada.
    expect(reduceDraft({ ...draft, ownPrice: 0.9 }, { type: 'city', code: '2304400' }, house).ownPrice).toBe(0.9);
  });

  it('ajustes, preço e orçamento', () => {
    const draft = run({ type: 'settings', change: { mode: 'offGrid' } }, { type: 'settings', change: { panelWatts: 600 } }, { type: 'budget', value: 20_000 });
    expect(draft.settings).toMatchObject({ mode: 'offGrid', panelWatts: 600, chemistry: 'lithium' });
    expect(draft.budget).toBe(20_000);
    expect(draft.items).toBeNull();
  });

  it('recomeçar volta à lista do começo e guarda só a cidade', () => {
    const draft = run({ type: 'city', code: '2304400' }, { type: 'distributor', code: 'enel_ce' }, { type: 'remove', id: 'ferro' }, { type: 'budget', value: 5 }, { type: 'restart' });
    expect(draft).toEqual({ ...EMPTY_DRAFT, city: '2304400', distributor: 'enel_ce' });
  });
});
