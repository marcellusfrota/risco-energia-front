import { compareNames } from '../format/text.ts';
import type { StateSummary } from './states.ts';

/** Estado marcado quando a pessoa chega. */
const FIRST = 'ce';

/** Os estados do seletor: os que a API tem, em ordem alfabética. */
export function stateChoices(withData: readonly StateSummary[]): StateSummary[] {
  return [...withData].sort((a, b) => compareNames(a.name, b.name));
}

/** O estado marcado: o escolhido; sem escolha, o Ceará; sem ele, o primeiro da lista; nulo sem estados. */
export function chosenState(choices: readonly StateSummary[], picked: string | null): StateSummary | null {
  return choices.find((s) => s.code === picked) ?? choices.find((s) => s.code === FIRST) ?? choices[0] ?? null;
}
