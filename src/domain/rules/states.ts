import type { Place } from '../models/place.ts';
import type { StateRef } from '../models/states.ts';

/** Como o texto se refere ao estado. */
export interface StatePhrases {
  /** Na barra, no progresso e no título da aba: "Ceará", "Estado de São Paulo". */
  readonly label: string;
  /** "no Ceará", "no estado de São Paulo". */
  readonly in: string;
  /** "do Ceará", "do estado de São Paulo". */
  readonly of: string;
  /** Só o nome, onde o texto já fala em estado: "do Ceará", "de São Paulo". */
  readonly nameOf: string;
}

/**
 * São Paulo e Rio de Janeiro levam "estado" porque a capital tem o mesmo nome: "no São Paulo"
 * estaria errado, e "em São Paulo" confundiria o estado com a cidade.
 */
const PHRASES: Readonly<Record<string, StatePhrases>> = {
  ce: { label: 'Ceará', in: 'no Ceará', of: 'do Ceará', nameOf: 'do Ceará' },
  df: {
    label: 'Distrito Federal', in: 'no Distrito Federal', of: 'do Distrito Federal', nameOf: 'do Distrito Federal',
  },
  es: { label: 'Espírito Santo', in: 'no Espírito Santo', of: 'do Espírito Santo', nameOf: 'do Espírito Santo' },
  sp: {
    label: 'Estado de São Paulo', in: 'no estado de São Paulo', of: 'do estado de São Paulo', nameOf: 'de São Paulo',
  },
  rj: {
    label: 'Estado do Rio de Janeiro', in: 'no estado do Rio de Janeiro', of: 'do estado do Rio de Janeiro',
    nameOf: 'do Rio de Janeiro',
  },
};

export function statePhrases(state: StateRef): StatePhrases {
  return PHRASES[state.code] ?? { label: state.name, in: `em ${state.name}`, of: `de ${state.name}`, nameOf: `de ${state.name}` };
}

/** Nome do lugar na barra, no progresso e no título da aba. */
export function placeLabel(place: Place): string {
  return place.kind === 'state' ? statePhrases(place).label : place.name;
}

/** Prefixo do código do IBGE → sigla do estado (os do produto e o Rio de Janeiro). */
const IBGE_PREFIXES: Readonly<Record<string, string>> = { '23': 'ce', '32': 'es', '33': 'rj', '35': 'sp', '53': 'df' };

/** Estado de um município pelo código do IBGE (7 dígitos); nulo se não for um código conhecido. */
export function stateOfMunicipality(code: string): string | null {
  if (!/^\d{7}$/.test(code)) return null;
  return IBGE_PREFIXES[code.slice(0, 2)] ?? null;
}

export interface PlaceTarget {
  readonly kind: 'state' | 'municipality';
  /** Sigla do estado em minúsculas. */
  readonly state: string;
}

/** O que o código de um endereço (`#m=`) aponta, entre os estados com dados; nulo se nada. */
export function resolvePlace(code: string, available: readonly string[]): PlaceTarget | null {
  if (available.includes(code)) return { kind: 'state', state: code };
  const state = stateOfMunicipality(code);
  return state !== null && available.includes(state) ? { kind: 'municipality', state } : null;
}
