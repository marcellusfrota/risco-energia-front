/** As colunas da comparação: uma para cada cidade; na caixa larga, o assunto da linha ganha a dele, antes das duas. */
export const COLUMNS = 'grid grid-cols-2 gap-x-1 @min-[30rem]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]';
export const ROW = `${COLUMNS} @min-[30rem]:border-b @min-[30rem]:border-line`;

/** O fundo de cada cidade, na ordem das colunas. */
export const COLUMN_TINTS = ['bg-column-1', 'bg-column-2'] as const;

export const CELL = 'border-0 whitespace-normal';
/** A coluna de uma cidade: nome, números e botão no mesmo eixo. */
export const CITY = `${CELL} grid place-items-center px-2 py-3 text-center text-balance font-bold`;
/** O assunto fica fora da cor das cidades: na caixa estreita, numa faixa em cima dos dois números. */
export const SUBJECT =
  `${CELL} col-span-2 px-0 pt-4 pb-1.5 text-center text-balance font-normal ` +
  '@min-[30rem]:col-span-1 @min-[30rem]:self-center @min-[30rem]:py-3 @min-[30rem]:pe-3 @min-[30rem]:text-start';
/** O canto não tem texto à vista; na caixa estreita ele sai da grade, para não empurrar as cidades. */
export const CORNER = `${CELL} p-0 absolute @min-[30rem]:static`;
