import type { ApplianceSource } from '../../models/appliance.ts';
import type { Source } from '../about.ts';

export const METHOD_TITLE = 'Como fazemos esta conta';

/** Uma parte da conta: o nome dela, em destaque na tela, e como ela é feita. */
export interface MethodStep {
  readonly term: string;
  readonly text: string;
}

/** A conta em palavras, na ordem em que ela acontece. */
export const METHOD: readonly MethodStep[] = [
  {
    term: 'Consumo',
    text: 'a potência do aparelho vezes as horas de uso. Quando há etiqueta do Inmetro, vale o consumo dela.',
  },
  {
    term: 'Painéis solares',
    text: 'o consumo do dia dividido pelo sol da cidade, contando que 25% se perde no caminho. Sem a rede da rua, vale o mês com menos sol.',
  },
  {
    term: 'Bateria',
    text: 'o que você marcou, pelo tempo que a luz costuma faltar na cidade. Entram as perdas, o limite de descarga e a folga para ela envelhecer.',
  },
  {
    term: 'Inversor',
    text: 'a soma da potência do que liga junto. Com a rede da rua, também a dos painéis.',
  },
  {
    term: 'Conta com painéis solares',
    text: 'o menor valor é o de quem usa quase tudo na hora do sol. O maior é o de quem manda tudo para a rede e busca de volta. Usar de dia o que gasta mais baixa a conta.',
  },
];

/** A parte em texto corrido, sem destaque. */
export const methodLine = ({ term, text }: MethodStep) => `${term}: ${text}`;

const FIXED_SOURCES: readonly Source[] = [
  { label: 'ANEEL, tarifas em vigor', url: 'https://dadosabertos.aneel.gov.br/dataset/tarifas-distribuidoras-energia-eletrica' },
  { label: 'ANEEL, partes da tarifa', url: 'https://dadosabertos.aneel.gov.br/dataset/componentes-tarifarias' },
  { label: 'Lei 14.300, de 2022', url: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/L14300.htm' },
  { label: 'Lei 15.269, de 2025', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15269.htm' },
  { label: 'Regras da ANEEL (REN 1.000)', url: 'https://www2.aneel.gov.br/cedoc/ren20211000.html' },
  { label: 'NASA, sol médio de 2001 a 2025', url: 'https://power.larc.nasa.gov/' },
  { label: 'CRESESB, manual de sistemas fotovoltaicos', url: 'https://cresesb.cepel.br/publicacoes/download/Manual_de_Engenharia_FV_2014.pdf' },
  {
    label: 'Ministério de Minas e Energia, guia de sistemas com bateria',
    url:
      'https://www.gov.br/mme/pt-br/assuntos/secretarias/secretaria-nacional-energia-eletrica/copy2_of_programa-de-eletrificacao-rural/' +
      'normativos/documentos/GuiaTcnicoparaAtendimentocomSistemasdeGeraoFotovoltaicanombitodosLPTeMLA..pdf',
  },
];

/** As fontes da conta e as dos aparelhos; a que não tem página única (os fabricantes) fica no texto. */
export function methodSources(appliances: readonly ApplianceSource[]): readonly Source[] {
  return [...FIXED_SOURCES, ...appliances.flatMap(({ name, url }) => (url === null ? [] : [{ label: name, url }]))];
}

/** O dia mais recente em que as fontes dos aparelhos foram lidas, em ISO; nulo sem fonte. */
export function appliancesReadOn(appliances: readonly ApplianceSource[]): string | null {
  return appliances.map(({ readOn }) => readOn).sort().at(-1) ?? null;
}
