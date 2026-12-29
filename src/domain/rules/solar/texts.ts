import type { ApplianceUsage } from '../../models/appliance.ts';
import type { Chemistry, Connection, Mode } from './settings.ts';

export const SOLAR_TITLE = 'Calculadora de energia solar';
export const SOLAR_LEAD =
  'Monte a lista dos seus aparelhos e veja quanto você gasta hoje com energia e quantos painéis, quantas baterias e que ' +
  'inversor a sua casa pediria.';

export const SOLAR_UNAVAILABLE = {
  off: 'A lista de aparelhos não está disponível agora.',
  offline: 'Sem internet, a calculadora não abre. Ela volta sozinha com a internet.',
};

export const CITY_TITLE = 'Sua cidade';
export const CITY_LEAD = 'Ela define o sol, o preço da energia e quanto tempo a luz costuma faltar.';
export const CITY_SEARCH = {
  label: 'Escolha a cidade',
  off: 'A busca por cidade não está disponível agora.',
  offline: 'Sem internet, a busca por cidade não funciona. Ela volta sozinha com a internet.',
};

export const LIST_TITLE = 'Seus aparelhos';
export const LIST_LEAD = 'Começamos com uma casa comum. Mude o que for diferente na sua.';
export const LIST_EMPTY = 'A lista está vazia.';
export const LIST_FULL = 'A lista chegou ao limite de 60 linhas. Remova uma para adicionar outra.';
export const LIST_PRIVACY = 'A sua lista fica guardada só neste aparelho. Nada é enviado.';
export const MAXIMUM_NOTE = 'Este valor é o máximo.';

/** O que vem depois do número, no campo do uso. */
export const USE_LABELS: Readonly<Record<Exclude<ApplianceUsage, 'always'>, string>> = {
  hours: 'horas por dia',
  minutes: 'minutos por dia',
  washes: 'lavagens por semana',
};
export const ALWAYS_ON = 'ligado o dia todo';

export const MODEL_TEXTS = {
  none: 'Nenhum modelo com esse nome. O valor comum continua valendo.',
  off: 'A lista de modelos não está disponível agora. O valor comum continua valendo.',
};

export const RESULT_TITLE = 'Resultado';
/** Lista vazia ou sem nenhuma hora de uso. */
export const RESULT_EMPTY = 'Adicione um aparelho, com o tempo de uso, para ver o resultado.';
export const NO_PRICE = {
  city: 'Escolha a cidade para ver o gasto e o tamanho do sistema.',
  distributor: 'Escolha a distribuidora para ver o gasto.',
  unknown: 'Não temos o preço da energia daqui. Use o da sua conta de luz.',
};
export const noPriceOf = (distributor: string) => `Ainda não temos o preço da ${distributor}. Use o da sua conta de luz.`;
export const CITY_UNAVAILABLE = 'Os dados da cidade não estão disponíveis agora.';
export const OWN_PRICE_HELP = 'Divida o total da conta pelo consumo em kWh. Assim os impostos já entram.';

/** A folha impressa. O endereço vai por extenso, para quem lê no papel. */
export const SHEET_TITLE = 'Lista para energia solar';
export const SHEET_ADDRESS = 'luzometro.com.br/calculadora-solar';

export const MODES: readonly { readonly id: Mode; readonly name: string; readonly detail: string }[] = [
  { id: 'grid', name: 'Com a rede da rua', detail: 'Sistema híbrido: a rede, os painéis e a bateria trabalham juntos.' },
  { id: 'offGrid', name: 'Sem a rede da rua', detail: 'Sistema off-grid: só painéis e bateria.' },
];

export const CHEMISTRIES: readonly { readonly id: Chemistry; readonly name: string }[] = [
  { id: 'lithium', name: 'Lítio' },
  { id: 'lead', name: 'Chumbo' },
];

export const CONNECTIONS: readonly { readonly id: Connection; readonly name: string }[] = [
  { id: 'single', name: 'Monofásica' },
  { id: 'two', name: 'Bifásica' },
  { id: 'three', name: 'Trifásica' },
];
