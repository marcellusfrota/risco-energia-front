import type { RestorationCurve } from '../../models/restoration.ts';

const STEP = 5;

/** Parcela das quedas que passa de tantos minutos; entre dois pontos da curva, linha reta. */
function stillOutAt({ stepMinutes, stillOut }: RestorationCurve, minutes: number): number {
  const position = Math.min(minutes / stepMinutes, stillOut.length - 1);
  const index = Math.floor(position);
  const before = stillOut[index] ?? 0;
  const after = stillOut[index + 1] ?? before;
  return before + (after - before) * (position - index);
}

/** Entre as quedas que passaram de `elapsed` minutos, a parcela que acabou até `target`, de 0 a 1. */
export function chanceBack(curve: RestorationCurve, elapsed: number, target: number): number {
  const now = stillOutAt(curve, elapsed);
  return now === 0 ? 1 : 1 - stillOutAt(curve, target) / now;
}

/** De 5 em 5 pontos, entre 5% e 95%: a conta não é mais fina do que isso, e nunca é certeza. */
export function roundedPercent(chance: number): number {
  const percent = Math.round((chance * 100) / STEP) * STEP;
  return Math.min(100 - STEP, Math.max(STEP, percent));
}
