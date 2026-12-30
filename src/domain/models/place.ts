import type { Chances } from './chances.ts';
import type { OutageDuration } from './duration.ts';
import type { Municipality } from './municipality.ts';
import type { RestorationCurve } from './restoration.ts';
import type { SeasonEntry } from './season.ts';
import type { StateOverview } from './state.ts';

export interface Highlights {
  /** Mês (1 a 12) com a maior parte das horas sem energia; nulo sem registros suficientes. */
  readonly peakMonth: number | null;
  /** Parte das horas de fevereiro a maio (a quadra chuvosa do Ceará); nula nos outros estados. */
  readonly rainySeasonShare: number | null;
  /** Índice da causa principal em `Meta.causes`; nulo sem registros suficientes. */
  readonly mainCause: number | null;
}

/** O que o estado e o município têm em comum: tudo o que as telas de números mostram. */
export interface PlaceBase {
  readonly code: string;
  readonly name: string;
  readonly circuitCount: number;
  readonly customers: number;
  readonly hours: number | null;
  readonly interruptions: number | null;
  readonly chances: Chances;
  /** Parte das horas sem energia em cada mês, de janeiro a dezembro. */
  readonly monthShares: readonly number[];
  /** Parte das horas por causa, na ordem de `Meta.causes`. */
  readonly causeShares: readonly number[];
  readonly season: SeasonEntry | null;
  readonly highlights: Highlights;
  /** Quanto tempo a luz demora para voltar; nulo com poucas quedas no período. */
  readonly duration: OutageDuration | null;
  /** Para quem está sem luz agora; nula nos dados anteriores a ela. */
  readonly restoration: RestorationCurve | null;
}

export type Place = Municipality | StateOverview;
