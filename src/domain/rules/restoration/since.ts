import { guessDay, isAhead, type OutageDay, startedAt } from './clock.ts';
import { FUTURE_TIME, NO_TIME } from './texts.ts';

/** O que a pessoa preencheu. Sem o dia, o horário decide. */
export interface SinceInput {
  readonly time: string;
  readonly day: OutageDay | null;
}

export type Since = { readonly kind: 'at'; readonly start: Date } | { readonly kind: 'before' };

/** O dia que aparece marcado: o escolhido ou, sem escolha, o do horário. */
export function shownDay({ time, day }: SinceInput, now: Date): OutageDay {
  return day ?? guessDay(time, now);
}

export function readSince(input: SinceInput, now: Date): Since | { readonly kind: 'error'; readonly message: string } {
  const day = shownDay(input, now);
  if (day === 'before') return { kind: 'before' };
  const start = startedAt(day, input.time, now);
  if (start === null) return { kind: 'error', message: NO_TIME };
  if (isAhead(start, now)) return { kind: 'error', message: FUTURE_TIME };
  return { kind: 'at', start: start > now ? now : start };
}
