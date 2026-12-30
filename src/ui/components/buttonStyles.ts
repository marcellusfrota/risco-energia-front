/**
 * O texto de um botão cabe em uma linha no celular de 390 px. Mais comprido que isto, ele quebra e o botão parece um cartão:
 * encurte o texto e deixe a explicação no parágrafo ao lado.
 */
export const BUTTON_TEXT_LIMIT = 33;

// Com a letra aumentada, o texto quebra em vez de alargar a página, e o recuo não cresce com ela.
const OUTLINE =
  'inline-flex min-h-12 min-w-0 cursor-pointer items-center gap-2 rounded-[0.7rem] border-2 bg-white py-1 ' +
  'text-start text-rot font-bold wrap-anywhere no-underline hover:text-white ';

/** Botão de contorno, em link ou em botão, de ícone e texto. */
export const OUTLINE_BUTTON = `${OUTLINE} px-[min(1.25rem,6vw)] border-data text-data hover:bg-data`;

/** O mesmo botão enchendo uma coluna estreita, para dois deles ficarem iguais lado a lado no celular. */
export const COLUMN_BUTTON = `${OUTLINE} w-full justify-center px-2 border-data text-data hover:bg-data`;

/** O contorno do que apaga. O ícone e o texto dizem o mesmo que a cor. */
export const DANGER_OUTLINE_BUTTON = `${OUTLINE} px-[min(1.25rem,6vw)] border-danger text-danger hover:bg-danger`;
