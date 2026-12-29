import type { ApplianceModel, ApplianceType, ModelUnit } from '../../models/appliance.ts';
import { type Draft, EMPTY_DRAFT } from './draft.ts';
import { type FreeAppliance, freeItem, hasAllDayChoice, type Item, itemOf, withModel } from './items.ts';
import { clamp, MAX_ITEMS, QUANTITY, USE } from './limits.ts';
import type { Settings } from './settings.ts';

/** Mudança numa linha da lista, pelo `id` dela. */
type ItemAction =
  | { readonly type: 'quantity'; readonly id: string; readonly value: number }
  | { readonly type: 'use'; readonly id: string; readonly value: number }
  | { readonly type: 'allDay'; readonly id: string; readonly value: boolean }
  | { readonly type: 'inOutage'; readonly id: string; readonly value: boolean }
  | { readonly type: 'model'; readonly id: string; readonly model: ApplianceModel | null; readonly unit: ModelUnit; readonly appliance: ApplianceType };

export type DraftAction =
  | ItemAction
  | { readonly type: 'remove'; readonly id: string }
  | { readonly type: 'add'; readonly appliance: ApplianceType }
  | { readonly type: 'addFree'; readonly appliance: FreeAppliance }
  | { readonly type: 'city'; readonly code: string }
  | { readonly type: 'distributor'; readonly code: string }
  | { readonly type: 'settings'; readonly change: Partial<Settings> }
  | { readonly type: 'ownPrice'; readonly value: number | null }
  | { readonly type: 'budget'; readonly value: number | null }
  | { readonly type: 'restart' };

function changed(item: Item, action: ItemAction): Item {
  switch (action.type) {
    case 'quantity':
      return { ...item, quantity: Math.floor(clamp(action.value, QUANTITY)) };
    case 'use':
      return { ...item, use: clamp(action.value, USE[item.usage]) };
    case 'allDay':
      return hasAllDayChoice(item) ? { ...item, allDay: action.value } : item;
    case 'inOutage':
      return { ...item, inOutage: action.value };
    case 'model':
      return withModel(item, action.model, action.unit, action.appliance);
  }
}

/** `n1`, `n2`…: o primeiro número acima de todos os que estão na lista. */
function nextId(items: readonly Item[]): string {
  const used = items.map(({ id }) => Number(/^n(\d+)$/.exec(id)?.[1] ?? 0));
  return `n${Math.max(0, ...used) + 1}`;
}

function added(items: readonly Item[], create: (id: string) => Item): readonly Item[] {
  return items.length >= MAX_ITEMS ? items : [...items, create(nextId(items))];
}

/** A próxima versão da lista. `starting` é a do começo, de onde parte a primeira mudança nos aparelhos. */
export function reduceDraft(draft: Draft, action: DraftAction, starting: readonly Item[]): Draft {
  const items = draft.items ?? starting;
  switch (action.type) {
    case 'remove':
      return { ...draft, items: items.filter((item) => item.id !== action.id) };
    case 'add':
      return { ...draft, items: added(items, (id) => itemOf(action.appliance, id)) };
    case 'addFree':
      return { ...draft, items: added(items, (id) => freeItem(id, action.appliance)) };
    case 'city':
      // Outra cidade, outro preço: o da conta da pessoa e a distribuidora escolhida deixam de valer.
      return action.code === draft.city ? draft : { ...draft, city: action.code, distributor: null, ownPrice: null };
    case 'distributor':
      return { ...draft, distributor: action.code };
    case 'settings':
      return { ...draft, settings: { ...draft.settings, ...action.change } };
    case 'ownPrice':
      return { ...draft, ownPrice: action.value };
    case 'budget':
      return { ...draft, budget: action.value };
    case 'restart':
      return { ...EMPTY_DRAFT, city: draft.city, distributor: draft.distributor };
    default:
      return { ...draft, items: items.map((item) => (item.id === action.id ? changed(item, action) : item)) };
  }
}
