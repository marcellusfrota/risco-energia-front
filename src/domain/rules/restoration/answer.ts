import type { RestorationCurve } from '../../models/restoration.ts';
import { chanceBack, roundedPercent } from './chance.ts';
import { halfHourAhead, hourWithArticle, minutesBetween } from './clock.ts';

/** Daqui a quanto tempo é cada cartão, em minutos. O horário anda com o relógio da pessoa. */
const AHEAD = [120, 240] as const;
/** Acima disto, o melhor é avisar a distribuidora de novo. */
const LONGEST_MINUTES = 480;

export interface ChanceCard {
  readonly percent: number;
  /** "até as 3h30". */
  readonly until: string;
}

export type OutageAnswer =
  | { readonly kind: 'chances'; readonly cards: readonly ChanceCard[] }
  | { readonly kind: 'long' };

/** O que dizer a quem está sem luz desde `start`. A conta usa o horário escrito no cartão. */
export function outageAnswer(curve: RestorationCurve, start: Date, now: Date): OutageAnswer {
  const elapsed = minutesBetween(start, now);
  if (elapsed > LONGEST_MINUTES) return { kind: 'long' };
  const cards = AHEAD.map((ahead) => {
    const target = halfHourAhead(now, ahead);
    const chance = chanceBack(curve, elapsed, minutesBetween(start, target));
    return { percent: roundedPercent(chance), until: `até ${hourWithArticle(target)}` };
  });
  // Dois horários com a mesma chance não dizem nada um sobre o outro.
  return { kind: 'chances', cards: cards.filter((card, i) => i === 0 || card.percent !== cards[0]?.percent) };
}
