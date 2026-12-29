import { formatDecimal } from '../../format/numbers.ts';
import { capitalize } from '../../format/text.ts';
import type { OutageDuration } from '../../models/duration.ts';
import { coverHours, hoursLabel, LONGEST_COVER_HOURS } from '../duration/phrases.ts';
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

const timeOf = (hours: number) => (Number.isInteger(hours * 2) ? hoursLabel(hours) : `${formatDecimal(hours)} horas`);

/** Acima de 12 horas, a página do tempo sem luz também não diz o número exato. */
const LONG_OUTAGES = `mais de 1 em cada 10 quedas passa de ${hoursLabel(LONGEST_COVER_HOURS)}.`;
const isLong = (hours: number) => hours > LONGEST_COVER_HOURS;

/** O que vale enquanto a pessoa não escolhe as horas: o que `outageBasis` dá sem a escolha dela. */
export function blankHours({ hours, source }: OutageBasis, place: OutagePlace | null): string {
  if (place === null) return 'Em branco, vale o tempo que a luz costuma faltar na sua cidade.';
  const used = `Em branco, usamos ${timeOf(hours)}`;
  const mostEnd = isLong(hours) ? LONG_OUTAGES : '9 de cada 10 quedas acabam até aí.';
  if (source === 'city') return `${used}: em ${place.city}, ${mostEnd}`;
  return source === 'state' ? `${used}: ${place.stateIn}, ${mostEnd}` : `${used}.`;
}

function timeSentence({ hours, source }: OutageBasis, { city, stateIn }: OutagePlace): string {
  const time = timeOf(hours);
  const mostEnd = isLong(hours) ? `${LONG_OUTAGES} A conta usa ${time}.` : `9 de cada 10 quedas acabam em até ${time}.`;
  switch (source) {
    case 'own':
      return `Você quer aguentar ${time} sem luz.`;
    case 'city':
      return `Em ${city}, ${mostEnd}`;
    case 'state':
      return `${city} não tem um número próprio. ${capitalize(stateIn)}, ${mostEnd}`;
    case 'default':
      return `Não temos o tempo das quedas daqui, e a conta usa ${time}. Você pode mudar no passo Equipamentos.`;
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
