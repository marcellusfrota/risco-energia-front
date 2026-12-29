import { formatPercent } from '../format/numbers.ts';
import { capitalize, formatList } from '../format/text.ts';
import type { Meta } from '../models/meta.ts';
import { sheetStartQuestion } from './aboutSheetStart.ts';
import { damagedAppliances } from './damagedAppliances.ts';
import { ESTIMATE_NOTICE } from './estimates.ts';
import { periodLabel } from './period.ts';

/** Fonte citada numa resposta, com o endereço. */
export interface Source {
  readonly label: string;
  readonly url: string;
}

export interface Question {
  readonly question: string;
  readonly answer: string;
  readonly sources?: readonly Source[];
}

const q = (question: string, answer: string): Question => ({ question, answer });

function sourcesAnswer(meta: Meta): string {
  const who = meta.distributors.length > 1 ? 'as distribuidoras informam' : 'a distribuidora informa';
  return (
    `Das interrupções que ${who} à ANEEL, publicadas como dados abertos, e da base geográfica da rede elétrica (BDGD). ` +
    'Os nomes das cidades vêm do IBGE. A ANEEL publica com cerca de dois meses de atraso: ' +
    `os dados vão até ${meta.forecast.dataUntilLabel}.`
  );
}

/**
 * Período da ficha; com mês de fora (D-051) ou menos de 12 meses, diz por quê e como os meses se somam.
 * Com uma cidade só no estado, não há posição para citar.
 */
function periodAnswer(meta: Meta): string {
  const { sheet } = meta;
  const numbers = formatList(['Horas', 'interrupções', ...(meta.coverage.municipalities > 1 ? ['posição'] : []), 'causas']);
  const parts = [`${numbers}: de ${periodLabel(sheet)}.`];
  if (sheet.excludedLabel !== null) {
    const many = sheet.excludedMonths.length > 1;
    parts.push(
      `${capitalize(sheet.excludedLabel)} ${many ? 'ficaram' : 'ficou'} de fora: alguma distribuidora do estado ` +
        `quase não tem registros publicados ${many ? 'nesses meses' : 'nesse mês'}.`,
    );
  }
  if (sheet.months !== 12) parts.push(`São ${sheet.months} meses, somados sem converter para um ano.`);
  parts.push(
    `Meses do ano: média de ${meta.monthProfile.label}, só anos completos. Chances: estimadas em ${meta.forecast.todayLabel}.`,
  );
  return parts.join(' ');
}

/** Onde há duração mínima, a conta segue o DEC nesse critério, e só nele. */
function officialAnswer({ sheet: { minimumMinutes } }: Meta): string {
  const account =
    minimumMinutes === null
      ? 'A conta é parecida com o DEC da ANEEL, mas não aplica os critérios oficiais, como expurgos e duração mínima.'
      : `A conta é parecida com o DEC da ANEEL. Como no DEC, só entram interrupções de ${minimumMinutes} minutos ou mais, ` +
        'mas os outros critérios oficiais, como os expurgos, não são aplicados.';
  return `Não. ${account} Por isso os valores são diferentes dos oficiais.`;
}

function relevantAnswer({ sheet: { minimumMinutes } }: Meta): string {
  const duration = minimumMinutes === null ? '' : ` de ${minimumMinutes} minutos ou mais`;
  return `Um dia em que interrupções não programadas${duration} atingiram 100 ou mais consumidores do mesmo circuito.`;
}

function chanceAnswer(meta: Meta): string {
  const f = meta.forecast;
  const test = f.finalTest;
  if (!test) {
    return (
      'Um modelo estatístico aprende com o histórico de cada circuito, a época do ano e as características da rede. ' +
      `Ele foi ajustado com resultados até ${f.fitUntilLabel} e ainda não passou pelo teste final.`
    );
  }
  return (
    'Um modelo estatístico aprende com o histórico de cada circuito desde 2018, a época do ano e as características da rede. ' +
    `Ele foi testado em ${test.label}, meses que não tinha visto: previu em média ${formatPercent(test.week.predicted)} para a semana, ` +
    `e aconteceu em ${formatPercent(test.week.observed)} das semanas; previu ${formatPercent(test.month.predicted)} para o mês, ` +
    `e aconteceu em ${formatPercent(test.month.observed)} dos meses.`
  );
}

function seasonQuestion(meta: Meta): Question | null {
  const s = meta.season;
  if (!s) return null;
  const [r0, r1] = s.referenceYears;
  return q(
    'O que é a perspectiva da quadra chuvosa?',
    `São cenários para as horas sem energia de fevereiro a maio de ${s.year}, se o El Niño continuar até lá. ` +
      `Partem da média de cada cidade nas quadras de ${r0} a ${r1} e ajustam três causas pelo clima: raios e vento e árvores pela chuva, ` +
      'falhas de equipamento e sobrecarga pela temperatura. A chuva e a temperatura de cada cenário vêm das ' +
      `${s.elNinoSeasons} quadras de El Niño desde ${s.firstElNinoYear}. ` +
      `Num teste em que cada quadra de ${r0} a ${r1} foi estimada sem os próprios dados, o ajuste pelo clima ` +
      (s.useClimate
        ? 'errou menos que a média simples.'
        : 'não errou menos que a média simples; por isso a tela mostra só o histórico.'),
  );
}

const PRODUCTS = q(
  'Por que há produtos nesta página?',
  'Para ajudar a manter o projeto. Os links da aba Produtos são de afiliado ou de anunciantes e aparecem marcados como publicidade. ' +
    'A seleção é a mesma para todas as cidades e não muda nenhum número. Os produtos não mudam a chance de faltar energia; só ajudam a passar por ela.',
);

/**
 * Perguntas da tela Sobre, na ordem da v1. `distributorNames`: quem atende o lugar (a cidade, ou
 * todas as distribuidoras do estado), para dizer a quem pedir o ressarcimento de aparelhos queimados.
 */
export function aboutQuestions(
  meta: Meta,
  hasProducts: boolean,
  privacy: string,
  distributorNames: readonly string[],
): Question[] {
  const list: (Question | null)[] = [
    q('Isso é oficial?', `Não. ${ESTIMATE_NOTICE}`),
    q('De onde vêm os números?', sourcesAnswer(meta)),
    q('As horas são o DEC oficial?', officialAnswer(meta)),
    q('O que é uma interrupção relevante?', relevantAnswer(meta)),
    q('Como a chance é calculada?', chanceAnswer(meta)),
    seasonQuestion(meta),
    q('Por que cidades com mais consumidores têm chance maior?', 'Porque é mais fácil uma interrupção atingir 100 consumidores num circuito grande. Para comparar, prefira cidades de tamanho parecido.'),
    q('O que é um circuito?', 'Um trecho da rede de média tensão que sai de uma subestação. Cada endereço é atendido por um circuito, e uma cidade costuma ter vários. O município de cada circuito é o mais frequente nos registros recentes.'),
    q('Qual é o período?', periodAnswer(meta)),
    sheetStartQuestion(meta),
    damagedAppliances(distributorNames),
    hasProducts ? PRODUCTS : null,
    q('A página coleta meus dados?', privacy),
  ];
  return list.filter((item): item is Question => item !== null);
}
