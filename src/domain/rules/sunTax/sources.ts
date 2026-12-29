import type { Source } from '../about.ts';

/** As normas foram lidas no Planalto e no Diário Oficial, que é a publicação original. */
export const law14300 = (where: string): Source => ({
  label: `Lei 14.300, de 2022, ${where}`,
  url: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/L14300.htm',
});

export const LAW_15269: Source = {
  label: 'Lei 15.269, de 2025, art. 7º',
  url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15269.htm',
};

/** Regras gerais da ligação de luz, com o consumo mínimo cobrado. */
export const RULE_1000: Source = {
  label: 'ANEEL, Resolução 1.000/2021, art. 291',
  url: 'https://www.in.gov.br/en/web/dou/-/resolucao-normativa-aneel-n-1.000-de-7-de-dezembro-de-2021-368359651',
};

/** A que pôs a Lei 14.300 nas regras da ANEEL. */
export const rule1059 = (where: string): Source => ({
  label: `ANEEL, Resolução 1.059/2023, ${where}`,
  url: 'https://www.in.gov.br/en/web/dou/-/resolucao-normativa-aneel-n-1.059-de-7-de-fevereiro-de-2023-463828999',
});

export const rule1176 = (where: string): Source => ({
  label: `ANEEL, Resolução 1.176/2026, ${where}`,
  url: 'https://www.in.gov.br/web/dou/-/resolucao-normativa-n-1.176-de-17-de-novembro-de-2026-745566480',
});

export const CHARGE_FACTOR_SOURCE: Source = {
  label: 'ANEEL, percentual do encargo em 2027',
  url: 'https://www.gov.br/aneel/pt-br/assuntos/noticias/2026/orcamento-da-cde-2027-de-r-56-4-bilhoes-e-aprovado-pela-aneel',
};

export const TARIFFS: readonly Source[] = [
  { label: 'ANEEL, tarifas em vigor', url: 'https://dadosabertos.aneel.gov.br/dataset/tarifas-distribuidoras-energia-eletrica' },
  { label: 'ANEEL, partes da tarifa', url: 'https://dadosabertos.aneel.gov.br/dataset/componentes-tarifarias' },
];

/** De onde sai que ela fica abaixo dos 700 GWh por ano. */
export const SANTA_MARIA: Source = {
  label: 'Santa Maria, balanço de 2023',
  url: 'https://portal.elfsm.com.br/wp-content/uploads/2024/05/BALANCO-SOCIETARIO-2023.pdf',
};
