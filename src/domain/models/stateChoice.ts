import type { StateRef } from './states.ts';

/** Um estado no seletor da tela inicial. Sem dados ainda, `available` é falso e ele aparece desativado (cinza). */
export interface StateChoice {
  readonly code: string;
  readonly name: string;
  readonly available: boolean;
}

/**
 * Estados que o seletor sempre mostra, nesta ordem. Sem dados, o Rio de Janeiro entra desativado:
 * sinaliza a expansão (D-043). SP e RJ são os maiores PIBs industriais do país (CNI, Perfil da
 * Indústria nos Estados, ano-base 2023).
 */
const SHOWN: readonly StateRef[] = [
  { code: 'ce', name: 'Ceará' },
  { code: 'sp', name: 'São Paulo' },
  { code: 'rj', name: 'Rio de Janeiro' },
];

const CEARA: StateChoice = { code: 'ce', name: 'Ceará', available: false };

/** O seletor: os estados de sempre, disponíveis se a API tiver dados deles, e outro estado com dados no fim. */
export function stateChoices(withData: readonly StateRef[]): StateChoice[] {
  const codes = new Set(withData.map((s) => s.code));
  const shown = SHOWN.map((s) => ({ code: s.code, name: s.name, available: codes.has(s.code) }));
  const others = withData
    .filter((s) => !SHOWN.some((known) => known.code === s.code))
    .map((s) => ({ code: s.code, name: s.name, available: true }));
  return [...shown, ...others];
}

/** O estado marcado: o escolhido, se tiver dados; senão o primeiro com dados; sem nenhum, o Ceará. */
export function chosenState(choices: readonly StateChoice[], picked: string | null): StateChoice {
  return choices.find((c) => c.available && c.code === picked) ?? choices.find((c) => c.available) ?? CEARA;
}
