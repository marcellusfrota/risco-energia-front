import { formatInteger, formatNumber } from '../../format/numbers.ts';
import type { Circuit, Municipality } from '../../models/municipality.ts';

/** O corte dos rankings da pesquisa: um circuito minúsculo não encabeça a lista. */
const MIN_CUSTOMERS = 1000;
const LISTED = 3;

export interface CircuitRow {
  readonly code: string;
  readonly hours: string;
  readonly customers: string;
}

export type ReportCircuits =
  | { readonly kind: 'single'; readonly code: string }
  | { readonly kind: 'list'; readonly rows: readonly CircuitRow[] }
  | { readonly kind: 'none' };

/** Circuito com números: o oculto, de poucos consumidores, não tem. */
export interface MeasuredCircuit extends Circuit {
  readonly customers: number;
  readonly hours: number;
}

const measured = (circuit: Circuit): circuit is MeasuredCircuit =>
  !circuit.hidden && circuit.customers !== null && circuit.hours !== null;

/** Os circuitos com mais horas que a média da cidade, do pior para o melhor. Com um só, ele é a própria média. */
export function worstCircuits({ circuits, hours }: Municipality): readonly MeasuredCircuit[] {
  if (circuits.length < 2 || hours === null) return [];
  return circuits
    .filter(measured)
    .filter((circuit) => circuit.customers >= MIN_CUSTOMERS && circuit.hours > hours)
    .sort((a, b) => b.hours - a.hours)
    .slice(0, LISTED);
}

export function reportCircuits(city: Municipality): ReportCircuits {
  const [only] = city.circuits;
  if (only !== undefined && city.circuits.length === 1) return { kind: 'single', code: only.code };
  const worst = worstCircuits(city);
  if (worst.length === 0) return { kind: 'none' };
  return {
    kind: 'list',
    rows: worst.map(({ code, hours, customers }) => ({ code, hours: formatNumber(hours), customers: formatInteger(customers) })),
  };
}
