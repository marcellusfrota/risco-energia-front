/** Telas da sequência de um lugar, na ordem da v1. Os ids aparecem nos endereços (`&tela=`). */
export const SCREEN_IDS = [
  'horas', 'mapa', 'posicao', 'semana', 'mes', 'quadra', 'meses', 'causas', 'circuitos', 'produtos', 'sobre',
] as const;

export type ScreenId = (typeof SCREEN_IDS)[number];

export function isScreenId(value: string | null): value is ScreenId {
  return value !== null && (SCREEN_IDS as readonly string[]).includes(value);
}

/** Sem perspectiva da quadra, sem a tela; sem produtos, sem a aba; o mapa só no estado (D-044). */
export function screenOrder(hasSeason: boolean, hasProducts: boolean, isState: boolean): ScreenId[] {
  return SCREEN_IDS.filter(
    (id) => (id !== 'quadra' || hasSeason) && (id !== 'produtos' || hasProducts) && (id !== 'mapa' || isState),
  );
}

const NAMES: Readonly<Record<ScreenId, string>> = {
  horas: 'Horas',
  posicao: 'Posição',
  mapa: 'Mapa',
  semana: 'Semana',
  mes: 'Mês',
  quadra: 'Quadra',
  meses: 'Meses',
  causas: 'Causas',
  circuitos: 'Circuitos',
  produtos: 'Produtos',
  sobre: 'F.A.Q.',
};

/** Nomes curtos do progresso; no estado, a posição é a lista de cidades e os circuitos, a tabela. */
export function screenNames(isState: boolean): Readonly<Record<ScreenId, string>> {
  return isState ? { ...NAMES, posicao: 'Cidades', circuitos: 'Tabela' } : NAMES;
}

/** Telas com texto centralizado (D-027). A quadra foi centralizada de 2026-12-04 a 2026-12-13; agora segue meses. */
export const CENTERED_SCREENS: ReadonlySet<ScreenId> = new Set([
  'horas', 'posicao', 'semana', 'mes',
]);
