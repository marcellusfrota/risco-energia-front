import { isCenteredScreen, type AnyScreenId } from '../../domain/rules/distributor/screens.ts';

/**
 * Fundo de cada tela ("Papel e tinta"). Classes inteiras, para o Tailwind encontrá-las. As telas da
 * distribuidora reaproveitam os fundos das de lugar, sem cor nova.
 */
const BACKGROUNDS: Readonly<Record<AnyScreenId, string>> = {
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
  abertura: 'bg-bg-hours',
  anos: 'bg-bg-months',
  duracao: 'bg-bg-week',
  extremos: 'bg-bg-season',
  hora: 'bg-bg-month',
  dados: 'bg-bg-causes',
  modelo: 'bg-bg-position',
};

/** Telas com o visual embaixo do texto, na largura toda (o modelo da distribuidora desde o QA de 2026-12-22). */
const SINGLE_COLUMN: ReadonlySet<AnyScreenId> = new Set(['circuitos', 'produtos', 'dados', 'modelo']);

/**
 * Cabeçalho largo, como o F.A.Q. (60rem): no F.A.Q. e nas telas com o visual embaixo (2ª rodada do QA
 * de 2026-12-22). Nas telas com o visual embaixo, os parágrafos perdem o limite próprio de 38rem e
 * acompanham o cabeçalho; as demais telas usam 40rem.
 */
const WIDE_TEXT = 'max-w-[60rem]';

/** Telas com texto e visual em metades iguais, alinhados pelo topo (a quadra, desde 2026-12-13). */
const HALVES: ReadonlySet<AnyScreenId> = new Set(['quadra']);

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
 * quadra), exceto circuitos e produtos (e os dados e o modelo da distribuidora), que ficam numa coluna.
 * Numa coluna só (visual embaixo, ou sem visual), o bloco do texto fica centralizado, com o texto à
 * esquerda, como no F.A.Q.: no computador, nada de um buraco à direita (QA de 2026-12-22).
 */
export function screenLayout(id: AnyScreenId, hasVisual: boolean): ScreenLayout {
  const centered = isCenteredScreen(id);
  const columns = !hasVisual
    ? ''
    : centered
      ? 'wide:gap-7'
      : SINGLE_COLUMN.has(id)
        ? 'wide:gap-8'
        : HALVES.has(id)
          ? 'wide:grid-cols-2 wide:items-start wide:gap-16'
          : 'wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] wide:items-center wide:gap-16';
  const oneColumn = !centered && (!hasVisual || SINGLE_COLUMN.has(id));
  const visualBelow = !centered && hasVisual && SINGLE_COLUMN.has(id);
  const width = visualBelow ? `${WIDE_TEXT} [&_p]:max-w-none` : id === 'sobre' ? WIDE_TEXT : 'max-w-[40rem]';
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
    text: ['grid min-w-0 gap-5', width, oneColumn ? 'mx-auto w-full' : '', centered ? 'justify-items-center' : ''].join(' '),
    visual: ['min-w-0', centered ? 'w-full max-w-[48rem]' : ''].join(' '),
    footnote: 'min-w-0 wide:col-span-full',
  };
}
