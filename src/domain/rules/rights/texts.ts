import type { Source } from '../about.ts';

export const RIGHTS_TITLE = 'Seus direitos quando falta luz';
export const RIGHTS_LEAD = 'O que as regras da ANEEL dizem sobre falta de luz, aparelho queimado, corte e religação.';
export const RIGHTS_DISCLAIMER = 'Resumo das regras da ANEEL, para informação. Não é parecer jurídico. Vale o texto da norma.';

export const RIGHTS_OTHER =
  'O Luzômetro cobre só as regras ligadas à falta de luz. Para conta alta, medidor, cobrança e troca de titular, ' +
  'veja a página da ANEEL ou ligue 167.';

/** O caminho para o artigo, que trata da conta de quem tem painel. */
export const RIGHTS_TO_SUN_TAX = 'Tem painel solar? Entenda a taxação do sol';

/** Página da ANEEL para o consumidor (lida em 2026-12-27). */
export const RIGHTS_OTHER_SOURCE: Source = {
  label: 'ANEEL, como resolver',
  url: 'https://www.gov.br/aneel/pt-br/consumidores/como-resolver',
};
