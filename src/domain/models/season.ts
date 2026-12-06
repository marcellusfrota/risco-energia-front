/** Perspectiva da próxima quadra chuvosa (fevereiro a maio), D-031. */

/** Horas por consumidor num cenário: valor central e faixa provável. */
export interface ScenarioRange {
  readonly central: number | null;
  readonly low: number | null;
  readonly high: number | null;
}

/** A quadra de um lugar (estado ou município). */
export interface SeasonEntry {
  readonly mean: number | null;
  readonly minimum: number | null;
  readonly maximum: number | null;
  /** Por id de cenário (`tipico`, `seco`, `chuvoso`, `referencia`). */
  readonly scenarios: Readonly<Record<string, ScenarioRange>> | null;
  readonly elNinoRange: readonly [number | null, number | null] | null;
}

export interface SeasonScenario {
  readonly id: string;
  readonly name: string;
  readonly rain: number | null;
  readonly temperature: number | null;
  readonly extrapolation: boolean;
  /** Variação das horas por mecanismo (`raios`, `vento e árvores`, `equipamento e sobrecarga`). */
  readonly mechanisms: Readonly<Record<string, number | null>>;
}

/** O que vale para todos os lugares. */
export interface SeasonOutlook {
  readonly year: number;
  readonly referenceYears: readonly [number, number];
  readonly useClimate: boolean;
  readonly elNinoSeasons: number;
  readonly firstElNinoYear: number;
  readonly referenceRainRange: readonly [number | null, number | null];
  readonly scenarios: readonly SeasonScenario[];
}
