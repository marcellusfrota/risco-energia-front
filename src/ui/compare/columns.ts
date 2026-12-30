/** As colunas da comparação: uma para cada cidade; na caixa larga, o assunto da linha ganha a dele, antes das duas. */
export const COLUMNS = 'grid grid-cols-2 gap-x-1 @min-[30rem]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]';

/** O fundo de cada cidade, na ordem das colunas. */
export const COLUMN_TINTS = ['bg-column-1', 'bg-column-2'] as const;
