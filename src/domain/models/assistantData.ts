import type { Source } from '../rules/about.ts';
import type { RightTopic } from './right.ts';

/** Estado no arquivo para assistentes. */
export interface AssistantState {
  /** Sigla em minúsculas (`ce`). */
  readonly code: string;
  readonly abbreviation: string;
  readonly name: string;
  /** Endereço da página, a partir de `site`; no estado com uma cidade só, a página dela. */
  readonly path: string;
  /** Por que o estado aparece como uma cidade só; nulo nos outros. */
  readonly note: string | null;
}

export interface AssistantCity {
  readonly code: string;
  readonly name: string;
  readonly state: string;
  readonly path: string;
  /** Códigos das distribuidoras (`enel_ce`). */
  readonly distributors: readonly string[];
  /** Motivo já escrito, para a cidade sem ficha própria; nulo com ficha. */
  readonly withoutSheet: string | null;
}

export interface AssistantGuide {
  readonly code: string;
  readonly name: string;
  readonly state: string;
  readonly path: string;
  readonly channels: readonly {
    readonly label: string;
    readonly value: string;
    readonly href: string;
    readonly note: string | null;
  }[];
  readonly app: string | null;
  /** O que fazer depois de avisar. */
  readonly steps: readonly string[];
  readonly sources: readonly Source[];
  readonly checkedOn: string;
}

/**
 * Conteúdo de `dados/assistentes.json`, o contrato com o servidor MCP (D-070): os textos do site que
 * não vêm da API. Mudança que quebre a leitura aumenta `schema`.
 */
export interface AssistantData {
  readonly schema: 1;
  /** Dia da geração (ISO). */
  readonly generatedOn: string;
  readonly site: string;
  readonly notice: string;
  /** O que a chance quer dizer. */
  readonly chanceNote: string;
  /** Só para a cidade com mais de um circuito. */
  readonly cityWideNote: string;
  readonly states: readonly AssistantState[];
  readonly cities: readonly AssistantCity[];
  readonly outage: {
    readonly path: string;
    readonly safety: string;
    readonly haveBill: string;
    readonly notice: string;
    readonly guides: readonly AssistantGuide[];
  };
  readonly rights: {
    readonly path: string;
    readonly disclaimer: string;
    readonly other: string;
    readonly otherSource: Source;
    readonly topics: readonly RightTopic[];
  };
}
