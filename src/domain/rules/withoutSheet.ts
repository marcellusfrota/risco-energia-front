import type { WithoutSheetReason } from '../models/withoutSheet.ts';

/** Motivo curto, para a tabela e a dica do mapa. */
export const REASON_LABELS: Readonly<Record<WithoutSheetReason, string>> = {
  served_by_neighbors: 'atendida por circuitos de cidades vizinhas',
  incomplete_data: 'dados incompletos',
  no_records: 'sem registros no ano',
};

/**
 * Motivo em linguagem simples, para a página da cidade. `stateOf` é "do Ceará"; `dataUntil`, o último
 * dia com dados (ISO): o ano dele é o do arquivo de interrupções da ANEEL em que a medida das cidades
 * foi feita (D-049).
 */
export function reasonText(reason: WithoutSheetReason, city: string, stateOf: string, dataUntil: string): string {
  switch (reason) {
    case 'served_by_neighbors':
      return (
        `A energia de ${city} chega por circuitos que atendem principalmente cidades vizinhas. ` +
        `Os números desses circuitos entram nas fichas dessas cidades e na ficha ${stateOf}.`
      );
    case 'incomplete_data':
      return (
        `Parte das interrupções registradas em ${city} não pôde ser ligada a um circuito da base que a distribuidora entrega à ANEEL. ` +
        'Com essa falta, a ficha mostraria menos horas sem energia do que a cidade teve; por isso ela não aparece.'
      );
    case 'no_records':
      return `O arquivo de interrupções que a ANEEL publica para ${dataUntil.slice(0, 4)} não tem nenhum registro de ${city}.`;
  }
}
