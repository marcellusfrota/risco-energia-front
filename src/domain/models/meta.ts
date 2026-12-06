import type { SeasonOutlook } from './season.ts';

export interface Calibration {
  readonly predicted: number;
  readonly observed: number;
}

export interface FinalTest {
  readonly label: string;
  readonly week: Calibration;
  readonly month: Calibration;
}

/** Datas em ISO (`AAAA-MM-DD`); os rótulos já vêm escritos em pt-BR. */
export interface ForecastCalendar {
  readonly today: string;
  readonly todayLabel: string;
  readonly weekStart: string;
  readonly weekLabel: string;
  readonly monthStart: string;
  readonly monthLabel: string;
  readonly dataUntil: string;
  readonly dataUntilLabel: string;
  readonly fitUntilLabel: string;
  readonly finalTest: FinalTest | null;
}

export interface SheetPeriod {
  readonly start: string;
  readonly endExclusive: string;
  readonly label: string;
  readonly withheldLabel: string | null;
}

export interface MonthProfile {
  readonly years: number;
  readonly label: string;
}

export interface CauseText {
  /** Grupo de causa como a distribuidora informa à ANEEL (`Meio ambiente`, `Terceiros`...). */
  readonly key: string;
  readonly name: string;
  readonly examples: string;
  readonly origin: string;
}

export interface Coverage {
  readonly municipalities: number;
  readonly circuits: number;
  readonly customers: number;
  readonly minCustomersPerCircuit: number;
}

export interface Meta {
  readonly generatedLabel: string;
  /** "São estimativas de um projeto independente..." (sem o "Não." da pergunta da v1). */
  readonly notice: string;
  readonly forecast: ForecastCalendar;
  readonly sheet: SheetPeriod;
  readonly monthProfile: MonthProfile;
  readonly causes: readonly CauseText[];
  readonly coverage: Coverage;
  readonly season: SeasonOutlook | null;
}
