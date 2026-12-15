import { CENTERED_SCREENS, type ScreenId } from '../../domain/rules/screens.ts';

/** Fundo de cada tela ("Papel e tinta"). Classes inteiras, para o Tailwind encontrá-las. */
const BACKGROUNDS: Readonly<Record<ScreenId, string>> = {
  horas: 'bg-bg-hours',
  posicao: 'bg-bg-position',
  mapa: 'bg-bg-map',
  semana: 'bg-bg-week',
  mes: 'bg-bg-month',
  quadra: 'bg-bg-season',
  meses: 'bg-bg-months',
  causas: 'bg-bg-causes',
  circuitos: 'bg-bg-circuits',
  produtos: 'bg-bg-products',
  sobre: 'bg-bg-about border-t border-line',
};

const SINGLE_COLUMN: ReadonlySet<ScreenId> = new Set(['circuitos', 'produtos']);

/** Telas com texto e visual em metades iguais, alinhados pelo topo (a quadra, desde 2026-12-13). */
const HALVES: ReadonlySet<ScreenId> = new Set(['quadra']);

export interface ScreenLayout {
  readonly section: string;
  readonly content: string;
  readonly text: string;
  readonly visual: string;
  /** Nota abaixo do texto e do visual, na largura toda. */
  readonly footnote: string;
}

/**
 * Classes das partes de uma tela, iguais às regras do CSS da v1: telas centralizadas com margem
 * igual dos dois lados no computador; texto e visual lado a lado nas demais (em metades iguais na
 * quadra), exceto circuitos e produtos, que ficam numa coluna.
 */
export function screenLayout(id: ScreenId, hasVisual: boolean): ScreenLayout {
  const centered = CENTERED_SCREENS.has(id);
  const columns = !hasVisual
    ? ''
    : centered
      ? 'wide:gap-7'
      : SINGLE_COLUMN.has(id)
        ? 'wide:gap-8'
        : HALVES.has(id)
          ? 'wide:grid-cols-2 wide:items-start wide:gap-16'
          : 'wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] wide:items-center wide:gap-16';
  // O F.A.Q. é uma coluna centralizada, com o texto à esquerda (2026-12-13).
  const textWidth = id === 'sobre' ? 'mx-auto w-full max-w-[60rem]' : id === 'produtos' ? 'max-w-[48rem]' : 'max-w-[40rem]';
  return {
    section: [
      'relative grid min-h-svh snap-start items-center px-page pt-[calc(var(--bar-height)+2rem)] pb-12',
      'wide:pr-[calc(var(--page-margin)+8rem)]',
      centered ? 'wide:pl-[calc(var(--page-margin)+8rem)]' : '',
      BACKGROUNDS[id],
    ].join(' '),
    content: [
      'appear-on-scroll mx-auto grid w-full max-w-[75rem] min-w-0 gap-10',
      columns,
      centered ? 'justify-items-center text-center' : '',
    ].join(' '),
    text: ['grid min-w-0 gap-5', textWidth, centered ? 'justify-items-center' : ''].join(' '),
    visual: ['min-w-0', centered ? 'w-full max-w-[48rem]' : ''].join(' '),
    footnote: 'min-w-0 wide:col-span-full',
  };
}
