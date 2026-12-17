import type { DistributorRef } from '../models/distributors.ts';

const listFormat = new Intl.ListFormat('pt-BR', { type: 'conjunction' });

/** "Distribuidora: Enel CE" ou "Distribuidoras: Neoenergia Elektro e EDP SP"; nulo sem nenhuma. */
export function distributorLine(distributors: readonly DistributorRef[]): string | null {
  if (distributors.length === 0) return null;
  const names = listFormat.format(distributors.map((d) => d.name));
  return `${distributors.length === 1 ? 'Distribuidora' : 'Distribuidoras'}: ${names}`;
}
