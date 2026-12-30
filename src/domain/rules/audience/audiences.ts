import { BUSINESS_HASH, CITY_HALLS_HASH, COMPANIES_HASH, COMPARE_HASH, REPORT_HASH } from '../addresses.ts';
import { BUSINESS_NAME } from '../business/texts.ts';
import { COMPARE_NAME } from '../compare/texts.ts';
import { CONTACT_EMAIL } from '../privacy/policy.ts';
import { REPORT_NAME } from '../report/texts.ts';
import type { SectionLink, TextSection } from '../textSection.ts';

/** Uma ferramenta que já funciona: o que ela responde, em uma frase, e o botão. */
export interface ReadyTool {
  readonly title: string;
  readonly text: string;
  readonly link: SectionLink;
}

/** Uma ferramenta que ainda não existe: o nome e o que ela vai fazer. */
export interface UpcomingTool {
  readonly title: string;
  readonly text: string;
}

/** A página de um público: as ferramentas prontas, as que vêm aí e os textos do fim. */
export interface Audience {
  readonly kind: 'companies' | 'cityHalls';
  readonly hash: string;
  /** O nome no menu, no rodapé e acima do título. */
  readonly name: string;
  readonly title: string;
  /** Título da aba do navegador, sem o nome do site. */
  readonly documentTitle: string;
  readonly description: string;
  readonly lead: readonly string[];
  /** As ferramentas feitas para este público que já funcionam. */
  readonly ready: readonly ReadyTool[];
  readonly upcoming: readonly UpcomingTool[];
  readonly sections: readonly TextSection[];
}

export const UPCOMING_TITLE = 'O que vem por aí';

const ESTIMATES =
  'São estimativas feitas com dados públicos da ANEEL, que saem com cerca de dois meses de atraso: não são aviso de que vai faltar luz.';
const PLACE = 'Os números valem para a cidade como um todo, não para um endereço.';
const CONTACT = { href: `mailto:${CONTACT_EMAIL}`, text: CONTACT_EMAIL };

export const COMPANIES: Audience = {
  kind: 'companies',
  hash: COMPANIES_HASH,
  name: 'Para empresas',
  title: 'Quanto a falta de luz pesa no seu negócio',
  documentTitle: 'Falta de luz para empresas',
  description:
    'Veja quantas horas de gerador ou bateria bastam no seu negócio e em qual de duas cidades falta menos luz. Gratuito.',
  lead: [
    'A venda, a produção e a mercadoria na geladeira dependem da luz. Saber quanto ela costuma faltar ajuda a se preparar.',
  ],
  ready: [
    {
      title: 'Quanto de gerador ou bateria basta?',
      text: 'Veja quantas horas de reserva bastam na maioria das quedas e quanto você vende no tempo sem luz.',
      link: { href: BUSINESS_HASH, text: BUSINESS_NAME },
    },
    {
      title: 'Em qual cidade falta menos luz?',
      text: 'Duas cidades lado a lado, para ajudar a escolher onde abrir uma loja, uma filial ou um depósito.',
      link: { href: COMPARE_HASH, text: COMPARE_NAME },
    },
  ],
  upcoming: [],
  sections: [
    { title: 'Como ler os números', text: [PLACE, ESTIMATES] },
    { title: 'Ajude a escolher', text: ['Que conta faria diferença no seu negócio? Escreva para nós.'], links: [CONTACT] },
  ],
};

export const CITY_HALLS: Audience = {
  kind: 'cityHalls',
  hash: CITY_HALLS_HASH,
  name: 'Para prefeituras',
  title: 'A falta de luz no seu município, em números',
  documentTitle: 'Falta de luz para prefeituras',
  description:
    'Monte a folha da sua cidade, com os números da falta de luz e as perguntas para a distribuidora. Em breve, as causas em detalhe. Gratuito.',
  lead: [
    'Quando falta luz, a aula é interrompida, o posto de saúde deixa de atender e a água pode não chegar.',
  ],
  ready: [
    {
      title: 'O que levar para a reunião com a distribuidora?',
      text: 'Uma folha pronta para imprimir, com os números da cidade e as perguntas que eles levantam.',
      link: { href: REPORT_HASH, text: REPORT_NAME },
    },
  ],
  upcoming: [
    {
      title: 'Causas em detalhe',
      text: 'Quanto das quedas vem de árvores, de raios ou de falha de equipamento. Um ponto de partida para planejar a poda, por exemplo.',
    },
  ],
  sections: [
    {
      title: 'Como ler os números',
      text: [PLACE, ESTIMATES, 'Eles também não são os indicadores oficiais (DEC e FEC) que a ANEEL usa para fiscalizar as distribuidoras.'],
    },
    { title: 'Ajude a escolher', text: ['Que informação ajudaria o seu município? Escreva para nós.'], links: [CONTACT] },
  ],
};

export const AUDIENCES: readonly Audience[] = [COMPANIES, CITY_HALLS];
