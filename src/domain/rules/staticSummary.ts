import { monthName } from '../format/months.ts';
import { formatNumber, formatPercent } from '../format/numbers.ts';
import { capitalize } from '../format/text.ts';
import type { Meta } from '../models/meta.ts';
import type { Place } from '../models/place.ts';
import { causeLead } from './causes.ts';
import { rankFromEnd } from './position.ts';

/** Texto da página estática de um lugar, para quem lê a página sem JavaScript. */
export interface StaticSummary {
  readonly title: string;
  readonly description: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

const CHANCE =
  'A chance de uma interrupção relevante na próxima semana e no próximo mês é calculada todo dia e aparece na página interativa.';

function hoursParagraph(place: Place, meta: Meta, of: string): string {
  if (place.hours === null) {
    return `Ainda não há registros suficientes para calcular as horas sem energia ${of} neste período.`;
  }
  return (
    `De ${meta.sheet.label}, cada consumidor ${of} ficou em média ${formatNumber(place.hours)} horas sem energia, ` +
    `em ${formatNumber(place.interruptions)} interrupções.`
  );
}

function positionParagraph(place: Place, meta: Meta): string | null {
  if (place.kind !== 'municipality' || place.hours === null) return null;
  const { rank, side } = rankFromEnd(place.position, meta.coverage.municipalities);
  return `${place.name} é a ${rank}ª cidade com ${side} horas sem energia entre os ${meta.coverage.municipalities} municípios do Ceará com dados.`;
}

function monthParagraph(place: Place): string | null {
  const peak = place.highlights.peakMonth;
  if (peak === null) return null;
  return (
    `${capitalize(monthName(peak))} é o mês em que a energia mais falta. Na quadra chuvosa, de fevereiro a maio, ` +
    `ficam ${formatPercent(place.highlights.rainySeasonShare)} das horas sem energia do ano.`
  );
}

function causeParagraph(place: Place, meta: Meta): string | null {
  const index = place.highlights.mainCause;
  const cause = index === null ? undefined : meta.causes[index];
  const share = index === null ? undefined : place.causeShares[index];
  if (!cause || share === undefined) return null;
  return `${causeLead(share)} das horas sem energia (${formatPercent(share)}) veio ${cause.origin}: ${cause.examples}.`;
}

/**
 * Resumo da página estática (sem a chance, que muda todo dia; o resumo só muda quando o front é
 * publicado). Os números são os da publicação usada no build, com o período escrito.
 */
export function staticSummary(place: Place, meta: Meta): StaticSummary {
  const isState = place.kind === 'state';
  const where = isState ? `no ${place.name}` : `em ${place.name}`;
  const of = isState ? `do ${place.name}` : `de ${place.name}`;
  const tail = 'Posição no estado, meses e causas mais comuns, com dados públicos da ANEEL.';
  const description =
    place.hours === null
      ? `Falta de energia ${where}: posição no estado, meses e causas mais comuns, com dados públicos da ANEEL.`
      : `${capitalize(where)}, cada consumidor ficou em média ${formatNumber(place.hours)} horas sem energia de ${meta.sheet.label}. ${tail}`;
  const paragraphs = [
    hoursParagraph(place, meta, of),
    positionParagraph(place, meta),
    monthParagraph(place),
    causeParagraph(place, meta),
    CHANCE,
    meta.notice,
  ].filter((text): text is string => text !== null);
  return {
    title: `Falta de energia ${where}${isState ? '' : ' (CE)'} · Luzômetro`,
    description,
    heading: `Falta de energia ${where}`,
    paragraphs,
  };
}
