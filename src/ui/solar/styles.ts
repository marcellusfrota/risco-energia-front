/** Cartão branco de cada parte da calculadora. No celular o recuo não cresce com a letra: em 200%, ele alargaria a página. */
export const CARD = 'grid min-w-0 gap-5 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere sm:p-8';

export const HEADING = 'font-title text-[1.75rem] leading-[1.2] font-semibold text-balance';
export const SUBHEADING = 'font-title text-[1.375rem] leading-[1.2] font-semibold text-balance';

/** Campo de texto e seletor. Letra de 16 px ou mais: abaixo disso o iPhone aproxima a tela ao tocar. */
export const FIELD =
  'min-h-12 min-w-0 rounded-[0.7rem] border-2 border-ink-2 bg-white px-3 text-rot text-ink ' +
  'aria-invalid:border-ink aria-invalid:bg-paper disabled:border-line disabled:bg-track disabled:text-ink-2';

export const SOLID_BUTTON =
  'min-h-12 cursor-pointer rounded-[0.7rem] bg-data px-5 text-rot font-bold text-white hover:bg-data-dark disabled:cursor-default ' +
  'disabled:bg-track disabled:text-ink-2';

/** Botão com contorno, de ícone e texto. */
export const OUTLINE_BUTTON =
  'inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-[0.7rem] border-2 border-data bg-white px-5 text-rot font-bold ' +
  'text-data hover:bg-data hover:text-white';

/** Ação secundária, com cara de link e altura para o toque. */
export const TEXT_BUTTON =
  'min-h-12 cursor-pointer justify-self-start text-start text-rot font-bold text-data underline decoration-[0.08em] ' +
  'underline-offset-[0.18em] hover:text-data-dark hover:decoration-[0.14em]';

/** Rótulo de caixa de marcar ou de opção: a linha inteira é clicável. */
export const CHOICE = 'flex min-h-12 cursor-pointer items-center gap-3 text-rot';
export const CHOICE_INPUT = 'size-6 flex-none cursor-pointer accent-data';

export const ERROR = 'border-l-4 border-sun pl-3 text-note font-bold';
