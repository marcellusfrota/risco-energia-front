import { isWithin, type Range } from '../../format/typedNumber.ts';
import type { ApplianceUsage } from '../../models/appliance.ts';
import { isInHours, type Item } from './items.ts';
import {
  BATTERY_KWH, BUDGET, MAX_ITEMS, MONTHLY_KWH, OUTAGE_HOURS, PANEL_WATTS, PRICE, QUANTITY, USE, WATTS,
} from './limits.ts';
import { DEFAULT_SETTINGS, type Settings } from './settings.ts';

/** O que a pessoa montou na calculadora. Fica guardado só no aparelho dela. */
export interface Draft {
  readonly version: 1;
  /** Código do IBGE. */
  readonly city: string | null;
  /** Só quando a cidade tem mais de uma distribuidora. */
  readonly distributor: string | null;
  /** Nulo enquanto ninguém mexeu: vale a lista do começo. */
  readonly items: readonly Item[] | null;
  readonly settings: Settings;
  /** Preço do kWh da conta da pessoa; nulo: o da ANEEL. */
  readonly ownPrice: number | null;
  readonly budget: number | null;
}

export const EMPTY_DRAFT: Draft = {
  version: 1, city: null, distributor: null, items: null, settings: DEFAULT_SETTINGS, ownPrice: null, budget: null,
};

/** Nome digitado pela pessoa. */
export const MAX_NAME_LENGTH = 60;
const LONGEST_TEXT = 200;

type Fields = Readonly<Record<string, unknown>>;

const isFields = (raw: unknown): raw is Fields => typeof raw === 'object' && raw !== null && !Array.isArray(raw);
const isText = (raw: unknown): raw is string => typeof raw === 'string' && raw.trim() !== '' && raw.length <= LONGEST_TEXT;
const isNumberIn = (raw: unknown, range: Range): raw is number => typeof raw === 'number' && isWithin(raw, range);
const isUsage = (raw: unknown): raw is ApplianceUsage => typeof raw === 'string' && Object.hasOwn(USE, raw);

const matching = (raw: unknown, pattern: RegExp) => (typeof raw === 'string' && pattern.test(raw) ? raw : null);
const numberOr = <T>(raw: unknown, range: Range, fallback: T) => (isNumberIn(raw, range) ? raw : fallback);
const oneOf = <T extends string>(raw: unknown, options: readonly T[], fallback: T) => options.find((option) => option === raw) ?? fallback;

/** Uma linha guardada; nula se algum campo não servir. */
function readItem(raw: unknown): Item | null {
  if (!isFields(raw)) return null;
  const { id, typeId, name, model, quantity, usage, use, allDay, watts, energyKwh, inOutage, motor, maximum } = raw;
  if (!isText(id) || !isText(name) || !isUsage(usage)) return null;
  if (!(typeId === null || isText(typeId)) || !(model === null || isText(model))) return null;
  if (!isNumberIn(quantity, QUANTITY) || !Number.isInteger(quantity) || !isNumberIn(use, USE[usage]) || !isNumberIn(watts, WATTS)) return null;
  if (!(energyKwh === null || isNumberIn(energyKwh, { ...MONTHLY_KWH, min: 0 }))) return null;
  if (typeof allDay !== 'boolean' || (allDay && !isInHours(usage))) return null;
  if (typeof inOutage !== 'boolean' || typeof motor !== 'boolean' || typeof maximum !== 'boolean') return null;
  return { id, typeId, name, model, quantity, usage, use, allDay, watts, energyKwh, inOutage, motor, maximum };
}

/** Nula quando nada se aproveita (o formato mudou, por exemplo): vale a lista do começo. A que a pessoa esvaziou continua vazia. */
function readItems(raw: unknown): readonly Item[] | null {
  if (!Array.isArray(raw)) return null;
  const byId = new Map<string, Item>();
  for (const entry of raw.slice(0, MAX_ITEMS)) {
    const item = readItem(entry);
    if (item !== null && !byId.has(item.id)) byId.set(item.id, item);
  }
  return raw.length > 0 && byId.size === 0 ? null : [...byId.values()];
}

function readSettings(raw: unknown): Settings {
  if (!isFields(raw)) return DEFAULT_SETTINGS;
  const base = DEFAULT_SETTINGS;
  return {
    mode: oneOf(raw.mode, ['grid', 'offGrid'], base.mode),
    panelWatts: numberOr(raw.panelWatts, PANEL_WATTS, base.panelWatts),
    chemistry: oneOf(raw.chemistry, ['lithium', 'lead'], base.chemistry),
    batteryKwh: numberOr(raw.batteryKwh, BATTERY_KWH, base.batteryKwh),
    outageHours: numberOr(raw.outageHours, OUTAGE_HOURS, null),
    connection: oneOf(raw.connection, ['single', 'two', 'three'], base.connection),
  };
}

/**
 * Lê o que estava guardado no aparelho, conferindo campo a campo: pode ser de uma versão antiga do site ou ter sido
 * estragado. Nulo quando não é uma lista nossa; linha que não serve sai, e o resto fica.
 */
export function readDraft(raw: unknown): Draft | null {
  if (!isFields(raw) || raw.version !== EMPTY_DRAFT.version) return null;
  return {
    version: EMPTY_DRAFT.version,
    city: matching(raw.city, /^\d{7}$/),
    distributor: matching(raw.distributor, /^[a-z0-9_]{1,40}$/),
    items: readItems(raw.items),
    settings: readSettings(raw.settings),
    ownPrice: numberOr(raw.ownPrice, PRICE, null),
    budget: numberOr(raw.budget, BUDGET, null),
  };
}
