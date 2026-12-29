/** Como se mede o uso: sempre ligado, horas ou minutos por dia, ou lavagens por semana. */
export type ApplianceUsage = 'always' | 'hours' | 'minutes' | 'washes';

/** O valor de cada modelo: potência (W), consumo do mês ou consumo de uma lavagem (kWh). */
export type ModelUnit = 'w' | 'kwh_month' | 'kwh_wash';

/** Um tipo de aparelho da calculadora, com o consumo típico e a fonte dele. */
export interface ApplianceType {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly usage: ApplianceUsage;
  /** Nulo só no que fica sempre ligado. */
  readonly defaultUse: number | null;
  readonly watts: number;
  /** Consumo medido do mês (ou de uma lavagem), quando existe. */
  readonly energyKwh: number | null;
  /** Grupo dos modelos medidos; nulo quando não há. */
  readonly group: string | null;
  /** Puxa mais energia na partida. */
  readonly motor: boolean;
  /** Liga e desliga sozinho: a potência é a máxima, e o consumo real costuma ser menor. */
  readonly maximum: boolean;
  readonly sources: readonly string[];
}

export interface ApplianceGroup {
  readonly id: string;
  readonly name: string;
  readonly unit: ModelUnit;
  readonly modelCount: number;
}

export interface ApplianceSource {
  readonly id: string;
  readonly name: string;
  readonly url: string | null;
  /** Dia da leitura, em ISO. */
  readonly readOn: string;
}

export interface ApplianceList {
  readonly generatedAt: string;
  readonly sources: readonly ApplianceSource[];
  readonly types: readonly ApplianceType[];
  readonly groups: readonly ApplianceGroup[];
}

export interface ApplianceModel {
  readonly brand: string;
  readonly model: string;
  readonly size: string | null;
  readonly value: number;
}

export interface ApplianceModelList {
  readonly group: string;
  readonly unit: ModelUnit;
  readonly items: readonly ApplianceModel[];
}
