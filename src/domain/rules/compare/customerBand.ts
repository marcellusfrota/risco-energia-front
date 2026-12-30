import type { Circuit } from '../../models/municipality.ts';

/** Com menos circuitos, a faixa seria só o melhor e o pior deles. */
const MIN_CIRCUITS = 5;
const LOW = 0.1;
const HIGH = 0.9;

export interface CustomerBand {
  readonly low: number;
  readonly high: number;
}

/**
 * Entre quantas horas ficaram 8 de cada 10 consumidores: do 10º ao 90º de cada 100, com as horas do circuito de cada um.
 * Nula com poucos circuitos. O oculto, de poucos consumidores, não tem número.
 */
export function customerBand(circuits: readonly Circuit[]): CustomerBand | null {
  const measured = circuits
    .flatMap(({ hidden, customers, hours }) => (hidden || customers === null || customers === 0 || hours === null ? [] : [{ customers, hours }]))
    .sort((a, b) => a.hours - b.hours);
  if (measured.length < MIN_CIRCUITS) return null;
  const everyone = measured.reduce((sum, { customers }) => sum + customers, 0);
  const hoursAt = (share: number) => {
    let reached = 0;
    return measured.find(({ customers }) => (reached += customers) >= share * everyone)?.hours ?? 0;
  };
  return { low: hoursAt(LOW), high: hoursAt(HIGH) };
}
