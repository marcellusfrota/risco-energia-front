import type { StateRef } from '../../models/states.ts';
import { statePhrases } from '../states.ts';
import type { ChanceCard } from './answer.ts';
import { elapsedLabel, hourWithArticle, minutesBetween, type OutageDay } from './clock.ts';

/** Nas páginas que só contam o passado, antes do botão para a chance de a luz voltar. */
export const NOW_TITLE = 'Está sem luz agora?';
/** O nome da área, para o leitor de tela. */
export const CHANCE_AREA = 'A chance de a luz voltar';
export const CITY_LABEL = 'Cidade';
export const TIME_LABEL = 'Desde que horas?';
export const DAY_LABEL = 'Dia';
export const DAYS: readonly { readonly id: OutageDay; readonly name: string }[] = [
  { id: 'today', name: 'Hoje' },
  { id: 'yesterday', name: 'Ontem' },
  { id: 'before', name: 'Anteontem' },
];
export const SEE_CHANCE = 'Ver a chance';
/** Volta ao formulário; onde só há uma cidade, só a hora muda. */
export const CHANGE = { cityAndTime: 'Mudar cidade ou horário', time: 'Mudar horário' } as const;
export const NO_CITY = 'Digite o nome da cidade.';
export const NO_TIME = 'Informe a hora em que a luz caiu.';
export const FUTURE_TIME = 'Esse horário ainda não chegou. A luz caiu ontem?';
export const CHANCES_TITLE = 'As probabilidades são:';
export const LONG_OUTAGE = 'Já são mais de 8 horas sem luz.';
export const CHANCE_OFF = 'A chance de a luz voltar não está disponível agora.';
export const LOADING_CHANCE = 'Carregando os dados da cidade…';
/** O botão das outras páginas para esta conta. */
export const TO_CHANCE = 'Ver a chance de a luz voltar';
/** Nas páginas prontas para buscadores. */
export const CHANCE_LEAD = 'Diga a cidade e desde que horas está sem luz e veja a chance de ela voltar em cerca de 2 e de 4 horas.';

/** Abaixo disto, a média do estado passa de um terço do número de quem está há muitas horas sem luz. */
const OWN_RECORDS = 10_000;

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

/** A cidade digitada não é da distribuidora da página. */
export function notServed(distributor: string): string {
  return `Não achamos essa cidade na área da ${distributor}. Escolha um nome da lista.`;
}

/** Depois de 8 horas: os canais estão na mesma página, logo abaixo. */
export function warnAgain(distributor: string): string {
  return `Avise a ${distributor} pelos canais abaixo. Se já avisou, avise de novo e guarde o número do protocolo.`;
}

/** A conta da cidade não chegou. */
export function cityOff(city: string): string {
  return `Não conseguimos carregar os dados de ${city}. Tente de novo.`;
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
