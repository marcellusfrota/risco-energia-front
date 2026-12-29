import type { Mode } from './settings.ts';

/** Uma parte do passo dos equipamentos: o que é, em palavras de quem nunca comprou um. */
export const PANEL_TEXTS = {
  title: 'Painel solar',
  text: 'É a placa que vai no telhado e transforma sol em energia.',
  watts: 'Potência de cada painel solar, em watts (W)',
  wattsHelp: 'Costuma vir no nome do produto, como "painel solar 550 W". Quanto maior o número, menos painéis você precisa.',
};

export const BATTERY_TEXTS = {
  title: 'Bateria',
  text: {
    grid: 'Guarda energia para manter ligados, quando a luz cai, os aparelhos que você marcou.',
    offGrid: 'Guarda a energia do sol para a noite e para os dias nublados.',
  } satisfies Readonly<Record<Mode, string>>,
  chemistry: 'Tipo de bateria',
  size: 'Quanto cada bateria guarda, em kWh',
  sizeHelp:
    'Vem na etiqueta ou no anúncio. Se só houver volts (V) e amperes-hora (Ah), multiplique um pelo outro e divida por 1.000. ' +
    'Uma de 12 V e 100 Ah guarda 1,2 kWh.',
  hours: 'Horas sem luz que a bateria deve aguentar',
};

export const CONNECTION_TEXTS = {
  title: 'Ligação com a rua',
  text: 'É como a distribuidora liga a sua casa. Está escrito na conta de luz. Cada tipo tem um valor mínimo por mês, que continua mesmo com painéis solares.',
  type: 'Tipo de ligação',
};
