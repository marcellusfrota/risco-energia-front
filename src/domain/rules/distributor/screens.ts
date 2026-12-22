import { CENTERED_SCREENS, type ScreenId } from '../screens.ts';

/**
 * Telas da página de uma distribuidora, na ordem do desenho. Os ids aparecem nos endereços (`&tela=`).
 * A tela das cidades saiu no QA de 2026-12-22: repetia a da página do estado.
 */
export const DISTRIBUTOR_SCREEN_IDS = [
  'abertura', 'anos', 'duracao', 'extremos', 'hora', 'dados', 'modelo', 'sobre',
] as const;

export type DistributorScreenId = (typeof DISTRIBUTOR_SCREEN_IDS)[number];

/** Qualquer tela, de lugar ou de distribuidora: as peças comuns da sequência aceitam as duas. */
export type AnyScreenId = ScreenId | DistributorScreenId;

export function isDistributorScreenId(value: string | null): value is DistributorScreenId {
  return value !== null && (DISTRIBUTOR_SCREEN_IDS as readonly string[]).includes(value);
}

/** Nomes curtos do progresso. */
export const DISTRIBUTOR_SCREEN_NAMES: Readonly<Record<DistributorScreenId, string>> = {
  abertura: 'Abertura',
  anos: 'Anos',
  duracao: 'Duração',
  extremos: 'Dias extremos',
  hora: 'Hora do dia',
  dados: 'Dados abertos',
  modelo: 'Modelo',
  sobre: 'F.A.Q.',
};

/** Telas da distribuidora com texto centralizado: a abertura e, desde o QA de 2026-12-22, a duração. */
const DISTRIBUTOR_CENTERED: ReadonlySet<AnyScreenId> = new Set(['abertura', 'duracao']);

/** Telas com texto centralizado: as de lugar (D-027) e as da distribuidora acima. */
export function isCenteredScreen(id: AnyScreenId): boolean {
  return DISTRIBUTOR_CENTERED.has(id) || (CENTERED_SCREENS as ReadonlySet<string>).has(id);
}
