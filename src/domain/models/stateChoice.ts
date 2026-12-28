import { compareNames } from '../format/text.ts';
import type { StateSummary } from './states.ts';

/** Estado marcado quando a pessoa chega. */
const FIRST = 'ce';

/** Os estados em ordem alfabética, como o site os lista; a API devolve na ordem em que entraram. */
export function statesByName(states: readonly StateSummary[]): StateSummary[] {
  return [...states].sort((a, b) => compareNames(a.name, b.name));
}

/** O estado marcado: o escolhido; sem escolha, o Ceará; sem ele, o primeiro da lista; nulo sem estados. */
export function chosenState(choices: readonly StateSummary[], picked: string | null): StateSummary | null {
  return choices.find((s) => s.code === picked) ?? choices.find((s) => s.code === FIRST) ?? choices[0] ?? null;
}
