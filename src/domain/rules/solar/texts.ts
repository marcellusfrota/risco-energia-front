import { formatInteger } from '../../format/numbers.ts';
import type { ApplianceUsage } from '../../models/appliance.ts';
import { CHEMISTRY } from './battery.ts';
import { type Chemistry, type Connection, MINIMUM_KWH, type Mode } from './settings.ts';

export const SOLAR_TITLE = 'Calculadora de energia solar';
/** Título da aba e da página estática. */
export const SOLAR_PAGE_TITLE = `${SOLAR_TITLE} e baterias`;
export const SOLAR_LEAD =
  'Monte a lista dos seus aparelhos e veja quanto você gasta hoje com energia e quantos painéis solares, quantas baterias e que ' +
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

export const LIST_LEAD = 'Deixe a lista como a sua casa: adicione aparelhos, tire os que não tem e diga quanto tempo cada um fica ligado.';
export const LIST_EMPTY = 'A lista está vazia. Adicione o primeiro aparelho.';
export const LIST_FULL = 'A lista chegou ao limite de 60 linhas. Remova uma para adicionar outra.';
export const LIST_PRIVACY = 'A sua lista fica guardada só neste dispositivo e não é enviada.';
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
export const IN_OUTAGE_HELP =
  `Em "${IN_OUTAGE}", marque o que a bateria deve manter quando a energia cair. O essencial, como geladeira, TV e internet, já ` +
  'vem marcado. Mude como quiser.';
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
/** Por que o tamanho do sistema não aparece, com o gasto já na tela. */
export const NO_SYSTEM = {
  city: 'Escolha a cidade para ver o tamanho do sistema.',
  sun: 'Ainda não temos o sol desta cidade. Sem ele, não dá para calcular o sistema.',
};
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
    detail: 'A rede, os painéis solares e a bateria trabalham juntos. Quando falta luz, a bateria segura o que você marcou.',
  },
  {
    id: 'offGrid',
    name: 'Sem a rede da rua',
    kind: 'Sistema off-grid',
    detail: 'Só painéis solares e bateria, sem ligação com a distribuidora. Pede mais painéis e muito mais bateria.',
  },
];

/** Uma opção de escolha única, com o que ela muda. */
interface Option<Id> {
  readonly id: Id;
  readonly name: string;
  readonly detail: string;
}

const depthOf = (chemistry: Chemistry) => `${formatInteger(CHEMISTRY[chemistry].depth * 100)}%`;
export const CHEMISTRIES: readonly Option<Chemistry>[] = [
  { id: 'lithium', name: 'Lítio', detail: `dá para usar até ${depthOf('lithium')} da carga` },
  { id: 'lead', name: 'Chumbo', detail: `só dá para usar até ${depthOf('lead')} da carga, por isso pede mais baterias` },
];

const minimumOf = (connection: Connection) => `paga pelo menos ${MINIMUM_KWH[connection]} kWh por mês`;
export const CONNECTIONS: readonly Option<Connection>[] = [
  { id: 'single', name: 'Monofásica', detail: minimumOf('single') },
  { id: 'two', name: 'Bifásica', detail: minimumOf('two') },
  { id: 'three', name: 'Trifásica', detail: minimumOf('three') },
];
