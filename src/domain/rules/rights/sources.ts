import type { Source } from '../about.ts';

/** Resolução 1.000/2021, no texto compilado da ANEEL. `where`: os artigos citados. */
export function mainRule(where: string): Source {
  return { label: `ANEEL, Resolução Normativa nº 1.000/2021, ${where}`, url: 'https://www2.aneel.gov.br/cedoc/ren20211000.html' };
}

/** Resolução 1.137/2025: falta longa em emergência e aviso ao consumidor. */
export const EMERGENCY_RULE: Source = {
  label: 'ANEEL, Resolução Normativa nº 1.137/2025',
  url: 'https://www2.aneel.gov.br/cedoc/ren20251137.pdf',
};

export const EMERGENCY_FAQ: Source = {
  label: 'ANEEL, perguntas frequentes da Resolução nº 1.137/2025',
  url: 'https://www.gov.br/aneel/pt-br/acesso-a-informacao/perguntas-frequentes/faq-resolucao-normativa-no-1-137-2025',
};

export const SUPPLY_QUALITY: Source = {
  label: 'ANEEL, qualidade do fornecimento de energia',
  url: 'https://www.gov.br/aneel/pt-br/assuntos/distribuicao/qualidade-do-fornecimento-de-energia-eletrica',
};
