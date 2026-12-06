import { CENTERED_SCREENS, type ScreenId } from '../../domain/rules/screens.ts';

/** Fundo de cada tela ("Papel e tinta"). Classes inteiras, para o Tailwind encontrá-las. */
const BACKGROUNDS: Readonly<Record<ScreenId, string>> = {
  horas: 'bg-bg-hours',
  posicao: 'bg-bg-position',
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

export interface ScreenLayout {
  readonly section: string;
  readonly content: string;
  readonly text: string;
  readonly visual: string;
}

/**
 * Classes das partes de uma tela, iguais às regras do CSS da v1: telas centralizadas com margem
 * igual dos dois lados no computador; texto e visual lado a lado nas demais, exceto circuitos e
 * produtos, que ficam numa coluna.
 */
export function screenLayout(id: ScreenId, hasVisual: boolean): ScreenLayout {
  const centered = CENTERED_SCREENS.has(id);
  const columns = !hasVisual
    ? ''
    : centered
      ? 'wide:gap-7'
      : SINGLE_COLUMN.has(id)
        ? 'wide:gap-8'
        : 'wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] wide:items-center wide:gap-16';
  const textWidth = id === 'sobre' ? 'max-w-none' : id === 'produtos' ? 'max-w-[48rem]' : 'max-w-[40rem]';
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
    visual: [
      'min-w-0',
      centered ? 'w-full max-w-[48rem]' : '',
      id === 'quadra' ? 'max-w-[62rem] text-start' : '',
    ].join(' '),
  };
}
