import type { StateRef } from '../../models/states.ts';
import { statePhrases } from '../states.ts';
import type { ChanceCard } from './answer.ts';
import { elapsedLabel, hourWithArticle, minutesBetween, type OutageDay } from './clock.ts';

export const NOW_TITLE = 'Está sem luz agora?';
export const TIME_LABEL = 'Desde que horas?';
export const DAY_LABEL = 'De que dia?';
export const DAYS: readonly { readonly id: OutageDay; readonly name: string }[] = [
  { id: 'yesterday', name: 'Ontem' },
  { id: 'today', name: 'Hoje' },
  { id: 'before', name: 'Antes de ontem' },
];
export const SEE_CHANCE = 'Ver a chance';
export const CHANGE_TIME = 'Mudar horário';
export const NO_TIME = 'Informe a hora em que a luz caiu.';
export const FUTURE_TIME = 'Esse horário ainda não chegou. A luz caiu ontem?';
export const CHANCES_TITLE = 'As probabilidades são:';
export const NOT_WARNED = 'Ainda não avisou?';
export const LONG_OUTAGE = 'Já são mais de 8 horas sem luz.';
export const WARN_AGAIN = 'Se já avisou, avise de novo e guarde o número do protocolo.';
/** Na escolha da cidade, antes de a pergunta aparecer. */
export const PICK_CITY = 'Escolha a sua cidade e diga desde que horas. Mostramos a chance de a luz voltar nas próximas horas.';
/** Das páginas de falta de luz para esta. */
export const TO_CHANCE = 'Veja a chance de a luz voltar';

/** Abaixo disto, a média do estado pesa mais do que as quedas da cidade. */
const OWN_RECORDS = 1000;

interface Basis {
  readonly city: string;
  /** Quedas da cidade na conta; nulo na cidade sem ficha. */
  readonly records: number | null;
  /** A única cidade do estado. */
  readonly alone: boolean;
  readonly state: StateRef;
  readonly sheet: { readonly label: string; readonly excludedLabel: string | null; readonly months: number };
}

function periodText({ label, excludedLabel, months }: Basis['sheet']): string {
  if (excludedLabel === null) return months === 12 ? ' em 12 meses' : `, de ${label}`;
  // O ano já está no período: "sem setembro", e não "sem setembro de 2026".
  const year = / de \d{4}$/.exec(label)?.[0] ?? '';
  const excluded = year !== '' && excludedLabel.endsWith(year) ? excludedLabel.slice(0, -year.length) : excludedLabel;
  return `, de ${label}, sem ${excluded}`;
}

/** De onde vem o número: as quedas da cidade, as dela com as do estado ou só as do estado. */
export function basisText({ city, records, alone, state, sheet }: Basis): string {
  const others = `cidades ${statePhrases(state).nameOf}`;
  const own = alone || (records !== null && records >= OWN_RECORDS);
  const mixed = own ? `de ${city}` : `de ${city} e das outras ${others}`;
  return `Com base nas quedas ${records === null && !alone ? `das ${others}` : mixed}${periodText(sheet)}.`;
}

/** Os cartões por extenso, para o leitor de tela. */
export function chancesText(cards: readonly ChanceCard[]): string {
  return cards.map(({ percent, until }) => `${percent}% ${until}.`).join(' ');
}

/** "Sem luz há 2 horas, desde as 23h de ontem." */
export function sinceText(start: Date, now: Date): string {
  const yesterday = start.getDate() === now.getDate() ? '' : ' de ontem';
  return `Sem luz há ${elapsedLabel(minutesBetween(start, now))}, desde ${hourWithArticle(start)}${yesterday}.`;
}
