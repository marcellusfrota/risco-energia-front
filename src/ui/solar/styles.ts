export { CHOICE, CHOICE_INPUT, ERROR, FIELD, SOLID_BUTTON, TEXT_BUTTON } from '../components/formStyles.ts';

/** Cartão branco de cada parte da calculadora. No celular o recuo não cresce com a letra: em 200%, ele alargaria a página. */
export const CARD = 'grid min-w-0 gap-5 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere sm:p-8';

export const HEADING = 'font-title text-[1.75rem] leading-[1.2] font-semibold text-balance';
export const SUBHEADING = 'font-title text-[1.375rem] leading-[1.2] font-semibold text-balance';

const OUTLINE =
  'inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-[0.7rem] border-2 bg-white px-5 py-1 text-start text-rot font-bold hover:text-white ';
/** Botão com contorno, de ícone e texto. */
export const OUTLINE_BUTTON = `${OUTLINE} border-data text-data hover:bg-data`;

/** Os dois do que apaga: o que pergunta e o que confirma. O ícone e o texto dizem o mesmo que a cor. */
export const DANGER_OUTLINE_BUTTON = `${OUTLINE} border-danger text-danger hover:bg-danger`;
export const DANGER_BUTTON = 'min-h-12 cursor-pointer rounded-[0.7rem] bg-danger px-5 text-rot font-bold text-white hover:bg-ink';
