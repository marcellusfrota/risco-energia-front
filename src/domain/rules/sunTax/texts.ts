import { formatDate } from '../../format/dates.ts';
import { CREDIT_RULES_READ_ON } from '../solar/creditRules.ts';

export const SUN_TAX_TITLE = 'Taxação do sol: o que é e quanto pesa na conta';

/** O "em resumo", logo abaixo do título. */
export const SUN_TAX_SUMMARY =
  'Não é um imposto sobre a luz do sol. É a cobrança pelo uso da rede quando a energia do seu painel vai para a rua e ' +
  'volta depois. Ela começou em 2023, sobe todo ano até 2028 e tem um segundo encargo a partir de janeiro de 2027.';

export const SUN_TAX_DISCLAIMER =
  `Resumo das regras, lidas nas normas em ${formatDate(CREDIT_RULES_READ_ON)}. Não é parecer jurídico. Vale o texto da norma.`;

export const TO_CALCULATOR = 'Abrir a calculadora';

/** O link que leva da calculadora e das outras páginas até aqui. */
export const TO_SUN_TAX = 'Entenda a taxação do sol';

export const YEAR_TABLE = { caption: 'Parte do Fio B cobrada em cada ano', year: 'Ano', share: 'Parte cobrada' };

/** Os hifens ocultos deixam o cabeçalho quebrar no celular, em vez de alargar a tabela. */
export const VALUE_TABLE = {
  caption: 'Preço de 100 kWh, em reais e sem impostos',
  name: 'Distri\u00ADbuidora',
  without: 'Sem painel',
  saving: 'Econo\u00ADmia',
};

export const PRICES_UNAVAILABLE = {
  loading: 'Carregando os preços das distribuidoras…',
  off: 'Os preços das distribuidoras não estão disponíveis agora.',
  offline: 'Sem internet, os preços das distribuidoras não aparecem. Eles voltam sozinhos com a internet.',
};

export const noRuleYet = (year: number) =>
  `A regra de ${year} para quem tem painel ainda não foi definida. Por isso, a tabela com os valores não aparece.`;
