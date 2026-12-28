import type { OutageGuide } from '../../models/outageGuide.ts';
import type { StateRef } from '../../models/states.ts';
import { OUTAGE_GUIDES } from './guides/index.ts';

/** Escritos aqui, e não lidos da API: a lista precisa abrir mesmo com ela fora do ar. */
const STATES: readonly StateRef[] = [
  { code: 'ce', name: 'Ceará' },
  { code: 'df', name: 'Distrito Federal' },
  { code: 'es', name: 'Espírito Santo' },
  { code: 'sp', name: 'São Paulo' },
];

export interface StateGuides extends StateRef {
  readonly guides: readonly OutageGuide[];
}

/** Os guias agrupados por estado, na ordem do seletor da página inicial. */
export function guidesByState(): StateGuides[] {
  return STATES.map((state) => ({ ...state, guides: OUTAGE_GUIDES.filter((g) => g.state === state.code) }));
}
