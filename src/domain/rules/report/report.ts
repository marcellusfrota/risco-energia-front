import { formatDate } from '../../format/dates.ts';
import { monthName } from '../../format/months.ts';
import { formatInteger, formatNumber, formatPercent } from '../../format/numbers.ts';
import { capitalize, formatList, plural } from '../../format/text.ts';
import type { RecentComparison } from '../../models/distributorSeries.ts';
import type { Meta } from '../../models/meta.ts';
import type { Municipality } from '../../models/municipality.ts';
import type { StateOverview } from '../../models/state.ts';
import { orderedCauses } from '../causes.ts';
import { missingReason } from '../duration/texts.ts';
import { periodLabel } from '../period.ts';
import { rankFromEnd } from '../position.ts';
import { soleCityNote } from '../soleCity.ts';
import { statePhrases } from '../states.ts';
import { reportCircuits, type ReportCircuits } from './circuits.ts';
import { type ReportYears, reportYears } from './comparison.ts';
import { reportQuestions } from './questions.ts';

export interface ReportInput {
  readonly city: Municipality;
  readonly state: StateOverview;
  readonly meta: Meta;
  /** A única cidade do estado: comparar com ele não diria nada. */
  readonly alone: boolean;
  /** Os dois anos da distribuidora com mais consumidores na cidade; nula sem ela ou quando a página dela não carrega. */
  readonly recent: RecentComparison | null;
  /** O dia de hoje, em ISO. */
  readonly today: string;
}

/** Um número em destaque e o que ele é. */
export interface ReportFigure {
  readonly value: string;
  readonly text: string;
}

/** A folha de uma cidade, já em texto. */
export interface CityReport {
  readonly title: string;
  readonly subtitle: string;
  readonly figures: readonly ReportFigure[];
  /** Por que o estado aparece como uma cidade só. */
  readonly note: string | null;
  readonly years: ReportYears | null;
  readonly causes: readonly { readonly name: string; readonly share: string }[];
  /** Em quanto tempo a luz volta e o mês com mais horas. */
  readonly back: readonly string[];
  readonly circuits: ReportCircuits;
  readonly questions: readonly string[];
  readonly footnote: string;
}

const NOTICE =
  'Estimativas feitas com dados públicos da ANEEL. Não são os indicadores oficiais (DEC e FEC). ' +
  'Os números valem para a cidade, não para um endereço.';

function figuresOf({ city, state, meta, alone }: ReportInput, hours: number): readonly ReportFigure[] {
  const own = { value: `${formatNumber(hours)} horas`, text: 'sem luz por consumidor' };
  if (alone) return [own];
  const { of } = statePhrases(meta.state);
  const total = meta.coverage.municipalities;
  const { rank, side } = rankFromEnd(city.position, total);
  return [
    own,
    ...(state.hours === null ? [] : [{ value: `${formatNumber(state.hours)} horas`, text: `é a média ${of}` }]),
    { value: `${rank}ª cidade`, text: `com ${side} horas entre as ${total} ${of} com dados suficientes` },
  ];
}

/** "3h17", "2 horas", "45 minutos". */
function timeLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} ${plural(rest, 'minuto', 'minutos')}`;
  return rest === 0 ? `${hours} ${plural(hours, 'hora', 'horas')}` : `${hours}h${String(rest).padStart(2, '0')}`;
}

function backOf({ city, state, meta }: ReportInput): readonly string[] {
  const duration = city.duration ?? state.duration;
  const { peakMonth } = city.highlights;
  const lines: string[] = [];
  if (duration !== null) {
    const time = timeLabel(duration.coversNinetyPercentMinutes);
    lines.push(
      city.duration === null
        ? `Em 9 de cada 10 quedas ${statePhrases(meta.state).in}, a luz voltou em até ${time}. ${missingReason(city.name, true)}`
        : `Em 9 de cada 10 quedas, a luz voltou em até ${time}.`,
    );
  }
  if (peakMonth !== null) lines.push(`Mês com mais horas sem luz, de ${meta.monthProfile.label}: ${monthName(peakMonth)}.`);
  return lines;
}

/** Tudo o que a folha mostra; nula para a cidade sem horas. */
export function cityReport(input: ReportInput): CityReport | null {
  const { city, meta, alone, recent, today } = input;
  if (city.hours === null) return null;
  const distributors = formatList(city.distributors.map((d) => d.name));
  return {
    title: `Falta de luz em ${city.name} (${meta.state.abbreviation})`,
    subtitle: [capitalize(periodLabel(meta.sheet)), `${formatInteger(city.customers)} consumidores`, distributors].join(' · '),
    figures: figuresOf(input, city.hours),
    note: alone ? soleCityNote(meta.state.code) : null,
    years: reportYears(city, recent),
    causes:
      city.highlights.mainCause === null
        ? []
        : orderedCauses(meta.causes, city.causeShares).map(({ name, share }) => ({ name, share: formatPercent(share) })),
    back: backOf(input),
    circuits: reportCircuits(city),
    questions: reportQuestions(city, meta),
    footnote: `${NOTICE} Relatório gerado em ${formatDate(today)}.`,
  };
}
