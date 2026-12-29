import type { OutageDuration } from '../../models/duration.ts';

const BAND_LABELS = ['Até 1 hora', 'De 1 a 4 horas', 'De 4 a 8 horas', 'Mais de 8 horas'] as const;

export interface DurationBand {
  readonly key: string;
  readonly label: string;
  /** Tamanho da barra, de 0 a 1. */
  readonly share: number;
  readonly text: string;
}

/** Porcentagens inteiras que somam 100: o que falta ao arredondar para baixo vai para as maiores sobras. */
export function bandPercents(shares: readonly number[]): readonly number[] {
  const exact = shares.map((share) => share * 100);
  const percents = exact.map((x) => Math.floor(x + 1e-6));
  const missing = 100 - percents.reduce((sum, x) => sum + x, 0);
  const byRemainder = exact
    .map((x, i) => ({ i, rest: x - (percents[i] ?? 0) }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i)
    .slice(0, Math.max(0, missing));
  for (const { i } of byRemainder) percents[i] = (percents[i] ?? 0) + 1;
  return percents;
}

/** Faixa que existe nunca aparece como 0%, nem apaga as outras com 100%. */
function percentText(percent: number, share: number): string {
  if (percent === 0 && share > 0) return 'menos de 1%';
  if (percent === 100 && share < 1) return 'mais de 99%';
  return `${percent}%`;
}

export function durationBands({ bandShares }: OutageDuration): readonly DurationBand[] {
  const percents = bandPercents(bandShares);
  return BAND_LABELS.map((label, i) => {
    const share = bandShares[i] ?? 0;
    return { key: label, label, share, text: percentText(percents[i] ?? 0, share) };
  });
}
