import type { CauseText } from '../models/meta.ts';

export type CauseCategory = 'nature' | 'network' | 'third-party' | 'other';

/** Grupos de causa que a distribuidora informa à ANEEL (chaves do arquivo de publicação). */
const CATEGORIES: Readonly<Record<string, CauseCategory>> = {
  'Meio ambiente': 'nature',
  'Próprias do sistema': 'network',
  Terceiros: 'third-party',
  Outras: 'other',
};

export function causeCategory(key: string): CauseCategory {
  return CATEGORIES[key] ?? 'other';
}

/** Começo do título da tela de causas, pelo tamanho da causa principal. */
export function causeLead(share: number): string {
  if (share >= 0.55) return 'A maior parte';
  if (share >= 0.45) return 'Cerca de metade';
  return 'A maior fatia';
}

export interface CauseItem extends CauseText {
  readonly share: number;
  readonly category: CauseCategory;
}

/** Causas da maior para a menor fatia; "outras causas" sempre no fim. */
export function orderedCauses(causes: readonly CauseText[], shares: readonly number[]): CauseItem[] {
  return causes
    .map((cause, i) => ({ ...cause, share: shares[i] ?? 0, category: causeCategory(cause.key) }))
    .sort((a, b) => Number(a.category === 'other') - Number(b.category === 'other') || b.share - a.share);
}
