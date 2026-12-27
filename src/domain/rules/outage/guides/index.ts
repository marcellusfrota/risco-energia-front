import type { OutageGuide } from '../../../models/outageGuide.ts';
import { distributorCodeOf } from '../../distributor/addresses.ts';
import { CPFL_PAULISTA, CPFL_PIRATININGA, CPFL_SANTA_CRUZ } from './cpfl.ts';
import { ENEL_CE, ENEL_SP } from './enel.ts';
import { EDP_SP, ELEKTRO, ENERGISA_SUL_SUDESTE } from './others.ts';

/** Os guias de todas as distribuidoras da base, em ordem alfabética de nome. */
export const OUTAGE_GUIDES: readonly OutageGuide[] = [
  CPFL_PAULISTA, CPFL_PIRATININGA, CPFL_SANTA_CRUZ, EDP_SP, ENEL_CE, ENEL_SP, ENERGISA_SUL_SUDESTE, ELEKTRO,
];

export function guideByCode(code: string): OutageGuide | null {
  return OUTAGE_GUIDES.find((g) => g.code === code) ?? null;
}

/** Pelo slug do endereço (`enel-ce`); nulo se não for de uma distribuidora com guia. */
export function guideBySlug(slug: string): OutageGuide | null {
  const code = distributorCodeOf(slug);
  return code === null ? null : guideByCode(code);
}
