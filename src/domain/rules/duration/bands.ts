import type { OutageDuration } from '../../models/duration.ts';
import { outOfTen } from './phrases.ts';

const BAND_LABELS = ['Até 1 hora', 'De 1 a 4 horas', 'De 4 a 8 horas', 'Mais de 8 horas'] as const;

export interface DurationBand {
  readonly key: string;
  readonly label: string;
  /** Tamanho da barra, de 0 a 1. */
  readonly share: number;
  readonly text: string;
}

/** Inteiros que somam `total`: o que falta ao arredondar para baixo vai para as maiores sobras. */
function wholeParts(exact: readonly number[], total: number): readonly number[] {
  const parts = exact.map((x) => Math.floor(x + 1e-6));
  const missing = total - parts.reduce((sum, x) => sum + x, 0);
  const byRemainder = exact
    .map((x, i) => ({ i, rest: x - (parts[i] ?? 0) }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i)
    .slice(0, Math.max(0, missing));
  for (const { i } of byRemainder) parts[i] = (parts[i] ?? 0) + 1;
  return parts;
}

/**
 * Porcentagens inteiras que somam 100 e combinam com a frase. Com 89,98% em até 4 horas, a frase diz "pelo menos 8
 * de cada 10": as duas primeiras faixas somam 89%, e não os 90% do arredondamento comum.
 */
export function bandPercents(duration: OutageDuration): readonly number[] {
  const exact = duration.bandShares.map((share) => share * 100);
  const [early, late] = [exact.slice(0, 2), exact.slice(2)];
  const count = outOfTen(duration);
  const limit = count < 9 ? count * 10 + 9 : 100;
  const within = Math.min(limit, Math.round(early.reduce((sum, x) => sum + x, 0)));
  return [...wholeParts(early, within), ...wholeParts(late, 100 - within)];
}

/** Faixa que existe nunca aparece como 0%, nem apaga as outras com 100%. */
function percentText(percent: number, share: number): string {
  if (percent === 0 && share > 0) return 'menos de 1%';
  if (percent === 100 && share < 1) return 'mais de 99%';
  return `${percent}%`;
}

export function durationBands(duration: OutageDuration): readonly DurationBand[] {
  const percents = bandPercents(duration);
  return BAND_LABELS.map((label, i) => {
    const share = duration.bandShares[i] ?? 0;
    return { key: label, label, share, text: percentText(percents[i] ?? 0, share) };
  });
}
