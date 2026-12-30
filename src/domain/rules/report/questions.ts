import { monthName } from '../../format/months.ts';
import { formatDecimal, formatNumber } from '../../format/numbers.ts';
import { capitalize } from '../../format/text.ts';
import type { Meta } from '../../models/meta.ts';
import type { Municipality } from '../../models/municipality.ts';
import { type CauseCategory, causeCategory, causeLead } from '../causes.ts';
import { worstCircuits } from './circuits.ts';
import { comparedMonths } from './comparison.ts';

const MOST_QUESTIONS = 4;
/** O pior circuito vira pergunta a partir desta vez a média da cidade. */
const CIRCUIT_TIMES = 1.5;
/** Mudança de um ano para o outro que vira pergunta: as duas condições juntas. */
const CHANGE_HOURS = 1;
const CHANGE_SHARE = 0.1;
/** Parte das horas num mês só. */
const MONTH_SHARE = 0.15;
/** Folga das contas em ponto flutuante (9,9 − 8,9 dá 0,9999…). */
const SLACK = 1e-9;

const PRIORITY =
  'Hospital, posto de saúde, escola e bombeamento de água têm prioridade quando a luz cai? Como a prefeitura avisa quais são?';

const BY_CAUSE: Readonly<Record<CauseCategory, (city: string) => string>> = {
  network: (city) => `Que obras e trocas de equipamento estão previstas para ${city}?`,
  nature: (city) => `Como estão a poda e a limpeza da rede em ${city}, e o que cabe à prefeitura?`,
  'third-party': () => 'Onde se concentram as batidas em postes e os furtos, e como a prefeitura pode ajudar?',
  other: () => 'Que causas são essas, e o que está sendo feito?',
};

/** "1,5 vez", "2 vezes", "cerca de 5 vezes": a partir de 3, sem casa. Quem decide é o número que aparece, já arredondado. */
function timesLabel(times: number): string {
  const shown = Math.round(times * 10) / 10;
  if (shown >= 3) return `cerca de ${formatDecimal(times, 0)} vezes`;
  return `${formatDecimal(shown, 1)} ${shown < 2 ? 'vez' : 'vezes'}`;
}

function circuitQuestion(city: Municipality): string | null {
  const [worst] = worstCircuits(city);
  if (worst === undefined || city.hours === null || city.hours <= 0) return null;
  const times = worst.hours / city.hours;
  if (times < CIRCUIT_TIMES - SLACK) return null;
  return (
    `O circuito ${worst.code} ficou ${formatNumber(worst.hours)} horas sem luz, ${timesLabel(times)} a média da cidade. ` +
    'O que aconteceu nele e que obra está prevista?'
  );
}

function yearQuestion({ yearComparison }: Municipality): string | null {
  if (yearComparison === null) return null;
  const { year, hours, previousHours } = yearComparison;
  const change = Math.abs(hours - previousHours);
  if (change < CHANGE_HOURS - SLACK || change < CHANGE_SHARE * previousHours - SLACK) return null;
  const rose = hours > previousHours;
  return (
    `${capitalize(comparedMonths(yearComparison))}, as horas sem luz ${rose ? 'subiram' : 'caíram'} de ${formatNumber(previousHours)} ` +
    `em ${year - 1} para ${formatNumber(hours)} em ${year}. ` +
    (rose ? 'O que explica a diferença?' : 'O que foi feito, e o que falta fazer?')
  );
}

function causeQuestion({ name, causeShares, highlights }: Municipality, { causes }: Meta): string | null {
  const main = highlights.mainCause;
  const cause = main === null ? undefined : causes[main];
  if (main === null || cause === undefined) return null;
  return `${causeLead(causeShares[main] ?? 0)} das horas veio ${cause.origin}. ${BY_CAUSE[causeCategory(cause.key)](name)}`;
}

/** Os meses vêm de vários anos completos, e não do período da ficha: a pergunta diz quais. */
function monthQuestion({ monthShares, highlights: { peakMonth } }: Municipality, { monthProfile }: Meta): string | null {
  const share = peakMonth === null ? 0 : (monthShares[peakMonth - 1] ?? 0);
  if (peakMonth === null || share < MONTH_SHARE) return null;
  return (
    `De ${monthProfile.label}, ${monthName(peakMonth)} concentrou ${formatNumber(share * 100, 0)}% das horas sem luz. ` +
    'O que é feito na rede antes dele?'
  );
}

/** As perguntas que os números da cidade levantam, até quatro. A do mês só entra se couber; a última serve a toda cidade. */
export function reportQuestions(city: Municipality, meta: Meta): readonly string[] {
  const asked = (question: string | null): question is string => question !== null;
  const first = [circuitQuestion(city), yearQuestion(city), causeQuestion(city, meta)].filter(asked);
  const month = [monthQuestion(city, meta)].filter(asked).slice(0, MOST_QUESTIONS - 1 - first.length);
  return [...first, ...month, PRIORITY];
}
