import type { OutageDuration } from '../../models/duration.ts';
import type { Sun } from '../../models/sun.ts';
import type { Tariff } from '../../models/tariff.ts';
import { creditYear } from './creditRules.ts';
import type { Draft } from './draft.ts';
import { billNote, type Fact, summaryParts, systemFacts } from './facts.ts';
import type { Item } from './items.ts';
import { blankHours, outageBasis, outageSentence } from './outage.ts';
import { type PriceBasis, priceBasis } from './prices.ts';
import { type SolarInput, type SolarResult, solarResult } from './result.ts';
import { type Warning, warnings } from './warnings.ts';

/** O que a conta precisa saber da cidade. */
export interface SolarPlace {
  readonly name: string;
  /** "Fortaleza (CE)". */
  readonly label: string;
  /** "no Ceará". */
  readonly stateIn: string;
  readonly sun: Sun | null;
  /** Nula enquanto a pessoa não escolhe, onde há mais de uma. */
  readonly distributor: { readonly name: string; readonly tariff?: Tariff | null } | null;
  readonly duration: OutageDuration | null;
  readonly stateDuration: OutageDuration | null;
}

/** Tudo o que a página e o papel mostram do resultado. */
export interface SolarReport {
  readonly price: PriceBasis;
  /** Nulo com a lista vazia ou sem consumo nenhum. */
  readonly result: SolarResult | null;
  readonly facts: readonly Fact[];
  readonly billNote: string | null;
  /** Quanto tempo a luz costuma faltar; só com a rede da rua. */
  readonly outage: string | null;
  /** O que vale com o campo das horas sem luz em branco. */
  readonly blankHours: string;
  readonly warnings: readonly Warning[];
  readonly summary: readonly string[];
}

interface Known {
  readonly draft: Draft;
  readonly items: readonly Item[];
  readonly place: SolarPlace | null;
}

/** `today` é o dia no aparelho da pessoa, em ISO: dele saem o ano da regra e o aviso de preço vencido. */
export function solarReport({ draft, items, place }: Known, today: string): SolarReport {
  const { settings, ownPrice } = draft;
  const price = priceBasis({ own: ownPrice, distributor: place?.distributor ?? null }, today);
  const durations = { city: place?.duration ?? null, state: place?.stateDuration ?? null };
  const basis = outageBasis({ own: settings.outageHours, ...durations });
  const names = place === null ? null : { city: place.name, stateIn: place.stateIn };
  const input: SolarInput = {
    items,
    sun: place?.sun ?? null,
    price: price.price,
    tariff: place?.distributor?.tariff ?? null,
    outageHours: basis.hours,
    settings,
    year: creditYear(Number(today.slice(0, 4))),
  };
  const result = solarResult(input);
  const system = result?.system ?? null;
  return {
    price,
    result,
    facts: result === null ? [] : systemFacts(result, input),
    billNote: billNote(result, input),
    outage: names === null || system?.kind !== 'grid' ? null : outageSentence(basis, names, system.battery),
    blankHours: blankHours(outageBasis({ own: null, ...durations }), names),
    warnings: warnings({ mode: settings.mode, items, priceSource: price.source }),
    summary: summaryParts(result),
  };
}
