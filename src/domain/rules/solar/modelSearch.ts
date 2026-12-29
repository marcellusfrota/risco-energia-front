import { compareNames, normalizeName } from '../../format/text.ts';
import type { ApplianceModel } from '../../models/appliance.ts';

interface IndexedModel {
  readonly model: ApplianceModel;
  /** Marca, modelo e tamanho como se procura: sem acento, minúsculo e sem espaços. */
  readonly key: string;
}

export type ModelIndex = readonly IndexedModel[];

const compact = (text: string) => normalizeName(text).replace(/\s+/g, '');

/** Prepara a lista uma vez, em ordem alfabética: alguns grupos têm mais de dois mil modelos. */
export function indexModels(models: readonly ApplianceModel[]): ModelIndex {
  return [...models]
    .sort((a, b) => compareNames(a.brand, b.brand) || compareNames(a.model, b.model))
    .map((model) => ({ model, key: compact(`${model.brand}${model.model}${model.size ?? ''}`) }));
}

export interface ModelMatches {
  readonly items: readonly ApplianceModel[];
  /** Quantos a busca achou, com os que não couberam. */
  readonly total: number;
}

/** Os modelos que têm todas as palavras digitadas, em ordem alfabética, até `limit`. */
export function searchModels(index: ModelIndex, text: string, limit: number): ModelMatches {
  const words = normalizeName(text).split(/\s+/).filter((word) => word !== '');
  const found = index.filter(({ key }) => words.every((word) => key.includes(word)));
  return { items: found.slice(0, limit).map(({ model }) => model), total: found.length };
}
