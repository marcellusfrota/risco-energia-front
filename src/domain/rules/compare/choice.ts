import { findCity, NO_CITY, type SearchCity, searchLabel, UNKNOWN_CITY } from '../citySearch.ts';
import { SAME_CITY } from './texts.ts';

export type CompareField = 'first' | 'second';

export interface CityPair {
  readonly first: SearchCity;
  readonly second: SearchCity;
}

/** Um aviso e o campo dele. */
export interface FieldError {
  readonly field: CompareField;
  readonly message: string;
}

export type Choice = ({ readonly kind: 'pair' } & CityPair) | ({ readonly kind: 'error' } & FieldError);

/** O que os códigos do endereço põem na tela: o texto dos campos, o aviso e, com as duas cidades certas, o par. */
export interface AddressChoice {
  readonly typed: Readonly<Record<CompareField, string>>;
  readonly error: FieldError | null;
  readonly pair: CityPair | null;
}

/** As duas cidades digitadas ou o primeiro campo com problema e o aviso dele. */
export function readChoice(cities: readonly SearchCity[], typedFirst: string, typedSecond: string): Choice {
  const refuse = (field: CompareField, typed: string): Choice => ({
    kind: 'error', field, message: typed.trim() === '' ? NO_CITY : UNKNOWN_CITY,
  });
  const first = findCity(cities, typedFirst, null);
  if (first === null) return refuse('first', typedFirst);
  const second = findCity(cities, typedSecond, null);
  if (second === null) return refuse('second', typedSecond);
  if (first.code === second.code) return { kind: 'error', field: 'second', message: SAME_CITY };
  return { kind: 'pair', first, second };
}

/** As cidades dos códigos do endereço. Um código que falta não é erro: a pessoa ainda vai escolher. */
export function choiceOf(cities: readonly SearchCity[], firstCode: string | null, secondCode: string | null): AddressChoice {
  const [first, second] = [firstCode, secondCode].map((code) => cities.find((city) => city.code === code));
  const typed = { first: first ? searchLabel(first) : '', second: second ? searchLabel(second) : '' };
  const refuse = (field: CompareField, message: string): AddressChoice => ({ typed, error: { field, message }, pair: null });
  if (firstCode !== null && !first) return refuse('first', UNKNOWN_CITY);
  if (secondCode !== null && !second) return refuse('second', UNKNOWN_CITY);
  if (!first || !second) return { typed, error: null, pair: null };
  if (first.code === second.code) return refuse('second', SAME_CITY);
  return { typed, error: null, pair: { first, second } };
}
