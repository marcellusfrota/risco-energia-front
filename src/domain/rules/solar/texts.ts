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

export const CITY_SEARCH = {
  label: 'Escolha a cidade',
  off: 'A busca por cidade não está disponível agora.',
  offline: 'Sem internet, a busca por cidade não funciona. Ela volta sozinha com a internet.',
};

export const LIST_LEAD = 'A lista começa com três aparelhos, como exemplo. Mude o uso deles e adicione os da sua casa.';
export const LIST_EMPTY = 'A lista está vazia.';
export const LIST_FULL = 'A lista chegou ao limite de 60 linhas. Remova uma para adicionar outra.';
export const LIST_PRIVACY = 'A sua lista fica guardada só neste aparelho. Nada é enviado.';
export const MAXIMUM_NOTE = 'Este valor é o máximo.';

/** Rótulo do campo do uso. */
export const USE_LABELS: Readonly<Record<ApplianceUsage, string>> = {
  always: 'Horas por dia',
  hours: 'Horas por dia',
  minutes: 'Minutos por dia',
  washes: 'Lavagens por semana',
};
export const ALL_DAY = 'Ligado o dia todo';
export const IN_OUTAGE = 'Fica ligado sem luz';
/** No aparelho fora da lista em que a pessoa deu o consumo do mês, não há horas para escolher. */
export const OWN_MONTHLY_USE = 'Consumo do mês informado por você.';

export const MODEL_TEXTS = {
  none: 'Nenhum modelo com esse nome. O valor comum continua valendo.',
  off: 'A lista de modelos não está disponível agora. O valor comum continua valendo.',
};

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

export const MODES: readonly { readonly id: Mode; readonly name: string; readonly kind: string; readonly detail: string }[] = [
  {
    id: 'grid',
    name: 'Com a rede da rua',
    kind: 'Sistema híbrido',
    detail: 'A rede, os painéis e a bateria trabalham juntos. Quando falta luz, a bateria segura o que você marcou.',
  },
  {
    id: 'offGrid',
    name: 'Sem a rede da rua',
    kind: 'Sistema off-grid',
    detail: 'Só painéis e bateria, sem ligação com a distribuidora. Pede mais painéis e muito mais bateria.',
  },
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
