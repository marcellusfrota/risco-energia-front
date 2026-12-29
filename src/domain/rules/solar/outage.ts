import { formatDecimal } from '../../format/numbers.ts';
import { capitalize } from '../../format/text.ts';
import type { OutageDuration } from '../../models/duration.ts';
import { coverHours, hoursLabel } from '../duration/phrases.ts';
import { tenthsUp } from './labels.ts';
import { clamp, OUTAGE_HOURS } from './limits.ts';
import type { Battery } from './result.ts';

/** Sem nenhum número do lugar. É perto do que Fortaleza e São Paulo tiveram em 2026. */
const DEFAULT_HOURS = 4;

export interface OutageBasis {
  /** Horas sem luz que a bateria precisa cobrir. */
  readonly hours: number;
  /** De onde elas vieram: a pessoa, a cidade, o estado ou o valor padrão. */
  readonly source: 'own' | 'city' | 'state' | 'default';
}

interface Known {
  readonly own: number | null;
  readonly city: OutageDuration | null;
  readonly state: OutageDuration | null;
}

const hoursOf = ({ coversNinetyPercentMinutes }: OutageDuration) => clamp(coverHours(coversNinetyPercentMinutes), OUTAGE_HOURS);

export function outageBasis({ own, city, state }: Known): OutageBasis {
  if (own !== null) return { hours: own, source: 'own' };
  if (city !== null) return { hours: hoursOf(city), source: 'city' };
  if (state !== null) return { hours: hoursOf(state), source: 'state' };
  return { hours: DEFAULT_HOURS, source: 'default' };
}

interface OutagePlace {
  readonly city: string;
  /** "no Ceará". */
  readonly stateIn: string;
}

function timeSentence({ hours, source }: OutageBasis, { city, stateIn }: OutagePlace): string {
  const time = Number.isInteger(hours * 2) ? hoursLabel(hours) : `${formatDecimal(hours)} horas`;
  const mostEnd = `9 de cada 10 quedas acabam em até ${time}.`;
  switch (source) {
    case 'own':
      return `Você quer aguentar ${time} sem luz.`;
    case 'city':
      return `Em ${city}, ${mostEnd}`;
    case 'state':
      return `${city} não tem um número próprio. ${capitalize(stateIn)}, ${mostEnd}`;
    case 'default':
      return `Não temos o tempo das quedas daqui, e a conta usa ${time}. Você pode mudar nos ajustes.`;
  }
}

/** Quanto tempo a luz costuma faltar e a bateria exata para isso, para quem procurar uma menor. */
export function outageSentence(basis: OutageBasis, place: OutagePlace, battery: Battery | null): string {
  const time = timeSentence(basis, place);
  if (battery === null) return time;
  const capacity = tenthsUp(battery.capacityKwh);
  const need = battery.units === 1 ? `bastaria uma bateria de ${capacity} kWh` : `é preciso ter ${capacity} kWh de bateria`;
  return `${time} Para isso, ${need}.`;
}
