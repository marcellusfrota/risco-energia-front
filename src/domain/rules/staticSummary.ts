import { monthName } from '../format/months.ts';
import { formatNumber, formatPercent } from '../format/numbers.ts';
import { capitalize } from '../format/text.ts';
import type { Meta } from '../models/meta.ts';
import type { Place } from '../models/place.ts';
import { statePath } from './addresses.ts';
import { causeLead } from './causes.ts';
import { ESTIMATE_NOTICE } from './estimates.ts';
import { periodLabel } from './period.ts';
import { rankFromEnd } from './position.ts';
import { soleCityNote } from './soleCity.ts';
import { statePhrases } from './states.ts';

/** Item da lista de links de um resumo; `note` vem depois do link, como texto. */
export interface SummaryLink {
  readonly href: string;
  readonly text: string;
  readonly note?: string;
}

/** Texto da página estática de um lugar, para quem lê a página sem JavaScript. */
export interface StaticSummary {
  readonly title: string;
  readonly description: string;
  readonly heading: string;
  /** Parágrafos antes da lista de links; só fazem sentido com ela. */
  readonly intro?: readonly string[];
  /** Lista antes dos outros parágrafos (os canais de quem está sem luz). */
  readonly links?: readonly SummaryLink[];
  readonly paragraphs: readonly string[];
  /** Link do fim do resumo: na cidade, a página do estado; no estado, a busca. */
  readonly link: { readonly href: string; readonly text: string };
}

const CHANCE =
  'A chance de uma interrupção relevante na próxima semana e no próximo mês é recalculada toda semana e aparece na página interativa.';
const TAIL = 'meses e causas mais comuns, com dados públicos da ANEEL.';
const TO_SEARCH = { href: '/', text: 'Buscar outra cidade no Luzômetro' };

function hoursParagraph(place: Place, meta: Meta, of: string): string {
  if (place.hours === null) {
    return `Ainda não há registros suficientes para calcular as horas sem energia ${of} neste período.`;
  }
  return (
    `De ${periodLabel(meta.sheet)}, cada consumidor ${of} ficou em média ${formatNumber(place.hours)} horas sem energia, ` +
    `em ${formatNumber(place.interruptions)} interrupções.`
  );
}

function positionParagraph(place: Place, meta: Meta): string | null {
  if (place.kind !== 'municipality' || place.hours === null) return null;
  const total = meta.coverage.municipalities;
  const { rank, side } = rankFromEnd(place.position, total);
  return (
    `${place.name} é a ${rank}ª cidade com ${side} horas sem energia entre as ${total} cidades ` +
    `${statePhrases(meta.state).of} com ficha própria.`
  );
}

/** O mês de pico e, onde existe (no Ceará), a parte da quadra chuvosa. */
function monthParagraph(place: Place): string | null {
  const peak = place.highlights.peakMonth;
  if (peak === null) return null;
  const month = `${capitalize(monthName(peak))} é o mês em que a energia mais falta.`;
  const rainy = place.highlights.rainySeasonShare;
  if (rainy === null) return month;
  return `${month} Na quadra chuvosa, de fevereiro a maio, ficam ${formatPercent(rainy)} das horas sem energia do ano.`;
}

function causeParagraph(place: Place, meta: Meta): string | null {
  const index = place.highlights.mainCause;
  const cause = index === null ? undefined : meta.causes[index];
  const share = index === null ? undefined : place.causeShares[index];
  if (!cause || share === undefined) return null;
  return `${causeLead(share)} das horas sem energia (${formatPercent(share)}) veio ${cause.origin}: ${cause.examples}.`;
}

/**
 * Resumo da página estática (sem a chance, que muda toda semana; o resumo só muda quando o front é
 * publicado). Os números são os da publicação usada no build, com o período escrito. `sole`: a única
 * cidade do estado, que não tem posição nem outras cidades para ver.
 */
export function staticSummary(place: Place, meta: Meta, { sole = false }: { readonly sole?: boolean } = {}): StaticSummary {
  const phrases = statePhrases(meta.state);
  const isState = place.kind === 'state';
  const where = isState ? phrases.in : `em ${place.name}`;
  const of = isState ? phrases.of : `de ${place.name}`;
  const tail = sole ? TAIL : `posição no estado, ${TAIL}`;
  const description =
    place.hours === null
      ? `Falta de energia ${where}: ${tail}`
      : `${capitalize(where)}, cada consumidor ficou em média ${formatNumber(place.hours)} horas sem energia de ` +
        `${periodLabel(meta.sheet)}. ${capitalize(tail)}`;
  const paragraphs = [
    hoursParagraph(place, meta, of),
    sole ? soleCityNote(meta.state.code) : positionParagraph(place, meta),
    monthParagraph(place),
    causeParagraph(place, meta),
    CHANCE,
    ESTIMATE_NOTICE,
  ].filter((text): text is string => text !== null);
  return {
    title: `Falta de energia ${where}${isState ? '' : ` (${meta.state.abbreviation})`} · Luzômetro`,
    description,
    heading: `Falta de energia ${where}`,
    paragraphs,
    link: isState || sole
      ? TO_SEARCH
      : { href: statePath(meta.state.name), text: `Ver as outras cidades ${phrases.of} no Luzômetro` },
  };
}
