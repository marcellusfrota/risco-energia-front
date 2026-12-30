import { BUSINESS_HASH, CITY_HALLS_HASH, COMPANIES_HASH, RIGHTS_HASH, SEARCH_HASH } from '../addresses.ts';
import { BUSINESS_NAME } from '../business/texts.ts';
import { distributorsHash } from '../distributor/addresses.ts';
import { durationHash } from '../duration/links.ts';
import { DURATION_BUTTON } from '../duration/texts.ts';
import { outageHash } from '../outage/links.ts';
import { OUTAGE_TITLE } from '../outage/texts.ts';
import { CONTACT_EMAIL } from '../privacy/policy.ts';
import type { TextSection } from '../textSection.ts';

/** Uma ferramenta que ainda não existe: o nome e o que ela vai fazer. */
export interface UpcomingTool {
  readonly title: string;
  readonly text: string;
}

/** A página de um público: o que ela vai ter e o que já dá para consultar. */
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
  readonly ready: readonly TextSection[];
  readonly upcoming: readonly UpcomingTool[];
  readonly sections: readonly TextSection[];
}

export const UPCOMING_TITLE = 'O que vem por aí';

const COVERAGE =
  'Nas cidades com dados suficientes do Ceará, do Distrito Federal, do Espírito Santo e de São Paulo. Gratuito e sem cadastro.';
const ESTIMATES =
  'São estimativas feitas com dados públicos da ANEEL, que saem com cerca de dois meses de atraso: não são aviso de que vai faltar luz.';
const PLACE = 'Os números valem para a cidade como um todo, não para um endereço.';
const DURATION_LINK = { href: durationHash(), text: DURATION_BUTTON };
const SEARCH_LINK = { href: SEARCH_HASH, text: 'Consultar uma cidade' };
const CONTACT = { href: `mailto:${CONTACT_EMAIL}`, text: CONTACT_EMAIL };

export const COMPANIES: Audience = {
  kind: 'companies',
  hash: COMPANIES_HASH,
  name: 'Para empresas',
  title: 'Quanto a falta de luz pesa no seu negócio',
  documentTitle: 'Falta de luz para empresas',
  description:
    'Veja quantas horas de gerador ou bateria bastam no seu negócio e quanto falta luz na sua cidade. Em breve, duas cidades lado a lado. Gratuito.',
  lead: [
    'A venda, a produção e a mercadoria na geladeira dependem da luz. Saber quanto ela costuma faltar ajuda a se preparar.',
  ],
  ready: [
    {
      title: 'Quanto de gerador ou bateria basta?',
      text: [
        'Informe a cidade, as vendas do mês e o horário em que você abre. A conta mostra quantas horas de reserva bastam na maioria das quedas e quanto você vende no tempo sem luz.',
      ],
      links: [{ href: BUSINESS_HASH, text: BUSINESS_NAME }],
    },
  ],
  upcoming: [
    {
      title: 'Comparar cidades',
      text: 'Duas cidades lado a lado: horas sem luz, causas e tempo até a luz voltar. Ajuda a escolher onde abrir uma loja, uma filial ou um depósito.',
    },
  ],
  sections: [
    {
      title: 'O que já dá para consultar',
      text: ['De cada cidade, você vê as horas sem luz, as causas e a chance de faltar luz.', COVERAGE],
      links: [
        SEARCH_LINK,
        DURATION_LINK,
        { href: distributorsHash(), text: 'Os números de cada distribuidora' },
        { href: RIGHTS_HASH, text: 'As regras da ANEEL para quem fica sem luz' },
      ],
    },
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
    'Em breve, ferramentas gratuitas para a prefeitura entender as quedas de luz no município. Veja o que já dá para consultar.',
  lead: [
    'Quando falta luz, a aula é interrompida, o posto de saúde deixa de atender e a água pode não chegar.',
    'Esta página vai reunir ferramentas gratuitas para a prefeitura entender as quedas no município e conversar com a distribuidora com números na mão. Elas entram aqui nos próximos dias.',
  ],
  ready: [],
  upcoming: [
    {
      title: 'Relatório do município',
      text: 'Uma página pronta para imprimir, com as horas sem luz, a posição no estado, as causas e o tempo até a luz voltar. Serve para reunião, ofício e audiência pública.',
    },
    {
      title: 'Causas em detalhe',
      text: 'Quanto das quedas vem de árvores, de raios ou de falha de equipamento. Um ponto de partida para planejar a poda, por exemplo.',
    },
  ],
  sections: [
    {
      title: 'O que já dá para consultar',
      text: ['De cada cidade, você vê as horas sem luz, as causas e a posição no estado.', COVERAGE],
      links: [
        SEARCH_LINK,
        DURATION_LINK,
        { href: outageHash(), text: OUTAGE_TITLE },
        { href: distributorsHash(), text: 'Os números da distribuidora que atende o município' },
      ],
    },
    {
      title: 'Como ler os números',
      text: [PLACE, ESTIMATES, 'Eles também não são os indicadores oficiais (DEC e FEC) que a ANEEL usa para fiscalizar as distribuidoras.'],
    },
    { title: 'Ajude a escolher', text: ['Que informação ajudaria o seu município? Escreva para nós.'], links: [CONTACT] },
  ],
};

export const AUDIENCES: readonly Audience[] = [COMPANIES, CITY_HALLS];
