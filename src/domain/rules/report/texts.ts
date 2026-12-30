import { REPORT_HASH } from '../addresses.ts';
import { CITIES_OFF } from '../citySearch.ts';

export const REPORT_NAME = 'Relatório do município';
export const REPORT_LEAD =
  'Uma folha com os números da falta de luz na cidade e as perguntas que eles levantam para a distribuidora. Por enquanto, só ' +
  'no Ceará, no Distrito Federal, no Espírito Santo e em São Paulo.';
export const SEE_REPORT = 'Ver relatório';
export const PRINT_REPORT = 'Imprimir ou salvar em PDF';
export const REPORT_ADDRESS = `luzometro.com.br/${REPORT_HASH.slice(1)}`;

/** Os títulos das partes da folha. */
export const REPORT_PARTS = {
  causes: 'De onde veio a falta de luz',
  back: 'Quando a luz volta',
  circuits: 'Circuitos com mais horas sem luz',
  questions: 'Perguntas para levar à distribuidora',
} as const;
export const CIRCUIT_COLUMNS = { code: 'Circuito', hours: 'Horas por consumidor', customers: 'Consumidores' } as const;
export const singleCircuit = (code: string) => `Um circuito atende a cidade: ${code}.`;

/** O título da aba (e do PDF) e, enquanto a folha não chega, o nome da área dela para o leitor de tela. */
export const reportOf = (city: string) => `Relatório de ${city}`;
export const LOADING_REPORT = 'Montando o relatório…';
export const REPORT_SEARCH = {
  off: CITIES_OFF,
  offline: 'Sem internet, o relatório não abre. Ele volta sozinho com a internet.',
} as const;

export const noReport = (city: string) => `Ainda não dá para montar o relatório de ${city}.`;
export const noReportData = (city: string) => `${city} não tem dados suficientes.`;
