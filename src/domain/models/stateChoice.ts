import { STATE_CODE, STATE_NAME } from './place.ts';

/** Um estado no seletor da tela inicial. Sem dados ainda, `available` é falso e ele aparece desativado (cinza). */
export interface StateChoice {
  readonly code: string;
  readonly name: string;
  readonly available: boolean;
}

const CEARA: StateChoice = { code: STATE_CODE, name: STATE_NAME, available: true };

/**
 * São Paulo e Rio de Janeiro entram desativados: sinalizam a expansão antes de haver dados (D-043, fase 1).
 * Os dois são os maiores PIBs industriais do país (CNI, Perfil da Indústria nos Estados, ano-base 2023).
 */
export const STATE_CHOICES: readonly StateChoice[] = [
  CEARA,
  { code: 'sp', name: 'São Paulo', available: false },
  { code: 'rj', name: 'Rio de Janeiro', available: false },
];

/** O estado de um código; o Ceará se o código não estiver na lista. */
export function findStateChoice(code: string): StateChoice {
  return STATE_CHOICES.find((choice) => choice.code === code) ?? CEARA;
}
