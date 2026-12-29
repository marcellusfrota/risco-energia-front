import type { DistributorSummary } from '../../models/distributorList.ts';
import type { DistributorRef } from '../../models/distributors.ts';
import type { StateRef } from '../../models/states.ts';
import { formatInteger } from '../../format/numbers.ts';
import { plural } from '../../format/text.ts';
import { statePhrases } from '../states.ts';
import { distributorHash, distributorsHash } from './addresses.ts';

/** Página com todas, por estado (`#distribuidoras`). */
export const ALL_DISTRIBUTORS_TITLE = 'As distribuidoras de energia';
export const ALL_DISTRIBUTORS_PAGE_TITLE = 'Distribuidoras de energia por estado';
export const ALL_DISTRIBUTORS_LEAD =
  'Escolha a distribuidora para ver como o serviço dela mudou desde 2018, como são as interrupções e quais cidades ela atende.';

/** "As distribuidoras do estado de São Paulo"; com uma só, "A distribuidora do Ceará". */
export function distributorsTitle(state: StateRef, count: number): string {
  const { of } = statePhrases(state);
  return count === 1 ? `A distribuidora ${of}` : `As distribuidoras ${of}`;
}

/** "234 cidades atendidas, 160 com ficha própria". */
export function servedLine(item: DistributorSummary): string {
  const total = item.municipalitiesWithSheet + item.municipalitiesWithoutSheet;
  return `${formatInteger(total)} ${plural(total, 'cidade atendida', 'cidades atendidas')}, ${formatInteger(item.municipalitiesWithSheet)} com ficha própria`;
}

/** "5.238.165 consumidores e 1.774 circuitos". */
export function sizeLine(item: DistributorSummary): string {
  return `${formatInteger(item.customers)} ${plural(item.customers, 'consumidor', 'consumidores')} e ${formatInteger(item.circuits)} ${plural(item.circuits, 'circuito', 'circuitos')}`;
}

/** Em `#distribuidoras`: o que a lista de um estado tem a mais que os nomes. */
export function stateListingText(state: StateRef): string {
  return `Cidades e consumidores das distribuidoras ${statePhrases(state).of}`;
}

/** Na página do estado: a página da única distribuidora ou a listagem; nada sem distribuidoras. */
export function stateDistributorsLink(state: StateRef, distributors: readonly DistributorRef[]): { href: string; text: string } | null {
  const [only] = distributors;
  if (only === undefined) return null;
  if (distributors.length === 1) return { href: distributorHash(only.code), text: `Página da distribuidora ${only.name}` };
  return { href: distributorsHash(state.code), text: `As ${distributors.length} distribuidoras ${statePhrases(state).of}` };
}
