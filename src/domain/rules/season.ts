import { formatSignedPercent } from '../format/numbers.ts';
import { plain, type Segment, strong } from '../format/rich.ts';
import type { SeasonOutlook, SeasonScenario } from '../models/season.ts';

/** Mecanismos ajustados pelo clima, na ordem da tabela da v1. */
export const MECHANISMS = [
  { id: 'raios', name: 'Raios' },
  { id: 'vento e árvores', name: 'Vento e árvores' },
  { id: 'equipamento e sobrecarga', name: 'Equipamento e sobrecarga' },
] as const;

const STEADY = 0.01;

export function mechanismTrend(change: number | null): string {
  const v = change ?? 0;
  return Math.abs(v) < STEADY ? 'ficar parecidas' : v < 0 ? 'cair' : 'subir';
}

export function mechanismArrow(change: number | null): string {
  const v = change ?? 0;
  return Math.abs(v) < STEADY ? '→' : v < 0 ? '↓' : '↑';
}

export function typicalScenario(outlook: SeasonOutlook): SeasonScenario | undefined {
  return outlook.scenarios.find((s) => s.id === 'tipico');
}

export function seasonSource(outlook: SeasonOutlook): string {
  const [r0, r1] = outlook.referenceYears;
  return (
    `Baseados nas ${outlook.elNinoSeasons} quadras de El Niño desde ${outlook.firstElNinoYear} ` +
    `(chuva da FUNCEME, índice do CPC/NOAA) e nas quadras de ${r0} a ${r1}. ` +
    'O prognóstico oficial da FUNCEME para a quadra sai em janeiro.'
  );
}

/** Cautelas: cenários fora do clima medido e quadras de referência mais chuvosas que o típico. */
export function seasonWarnings(outlook: SeasonOutlook): string[] {
  const [r0, r1] = outlook.referenceYears;
  const warnings: string[] = [];
  const outside = outlook.scenarios.filter((s) => s.extrapolation).map((s) => s.name);
  if (outside.length > 0) {
    warnings.push(`${outside.join(' e ')}: clima fora do que foi medido de ${r0} a ${r1}; leia com mais cautela.`);
  }
  const driest = outlook.referenceRainRange[0];
  const typicalRain = typicalScenario(outlook)?.rain;
  if (driest != null && typicalRain != null && driest > typicalRain) {
    warnings.push(`Nenhuma quadra de ${r0} a ${r1} foi tão seca quanto um El Niño típico.`);
  }
  return warnings;
}

/** Os dois parágrafos sobre chuva e calor no cenário típico. */
export function mechanismParagraphs(outlook: SeasonOutlook): Segment[][] {
  const typical = typicalScenario(outlook);
  if (!typical) return [];
  const m = typical.mechanisms;
  const change = (id: string) => m[id] ?? null;
  const hot = (typical.temperature ?? 0) > 0;
  return [
    [
      plain(`Com ${(typical.rain ?? 0) < 0 ? 'menos' : 'mais'} chuva, as horas por raios tendem a ${mechanismTrend(change('raios'))} `),
      strong(`(${formatSignedPercent(change('raios'))})`),
      plain(`, e as por vento e árvores, a ${mechanismTrend(change('vento e árvores'))} `),
      strong(`(${formatSignedPercent(change('vento e árvores'))})`),
      plain('.'),
    ],
    [
      plain(
        `Com ${hot ? 'mais' : 'menos'} calor, o consumo ${hot ? 'sobe' : 'cai'} (ventiladores e ar-condicionado), ` +
          `e as falhas de equipamento e sobrecarga tendem a ${mechanismTrend(change('equipamento e sobrecarga'))} `,
      ),
      strong(`(${formatSignedPercent(change('equipamento e sobrecarga'))})`),
      plain('.'),
    ],
  ];
}
