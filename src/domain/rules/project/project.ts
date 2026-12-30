import { BUSINESS_HASH, SOLAR_HASH, SUN_TAX_HASH } from '../addresses.ts';
import { AUDIENCES } from '../audience/audiences.ts';
import { BUSINESS_NAME } from '../business/texts.ts';
import { INDEPENDENCE } from '../independence.ts';
import { outageHash } from '../outage/links.ts';
import { OUTAGE_TITLE } from '../outage/texts.ts';
import { CONTACT_EMAIL } from '../privacy/policy.ts';
import { SOLAR_TITLE } from '../solar/texts.ts';
import type { SectionLink, TextSection } from '../textSection.ts';
import { API_CODE_URL, FRONT_CODE_URL, INSTAGRAM_URL } from './links.ts';

export const PROJECT_TITLE = 'Sobre o projeto';

export const PROJECT_LEAD =
  'O Luzômetro mostra quanto, quando e por que falta luz em cada cidade, em linguagem simples e de graça.';

/** As páginas que o texto do projeto cita. */
export const PROJECT_LINKS: readonly SectionLink[] = [
  { href: SOLAR_HASH, text: SOLAR_TITLE },
  { href: SUN_TAX_HASH, text: 'Taxação do sol' },
  { href: BUSINESS_HASH, text: BUSINESS_NAME },
  ...AUDIENCES.map(({ hash, name }) => ({ href: hash, text: name })),
];

/** "Sobre o projeto" (`#sobre`): o único lugar do site que diz quem faz (pedido do usuário em 2026-12-29). */
export const PROJECT_SECTIONS: readonly TextSection[] = [
  {
    title: 'O que você encontra aqui',
    text: [
      'Nas cidades com dados suficientes: quantas horas elas ficaram sem energia, em que meses, por quais causas e em quanto tempo a luz costuma voltar. E a chance estimada de uma interrupção na próxima semana e no próximo mês.',
      'Para quem está sem luz, a chance de ela voltar nas próximas horas, os canais de cada distribuidora e os direitos do consumidor.',
      'Para quem pensa em energia solar, uma calculadora de painéis e baterias e um artigo sobre a taxação do sol.',
      'Para quem tem um negócio, quantas horas de gerador ou bateria bastam na maioria das quedas e quanto se vende no tempo sem luz.',
      'Por enquanto, só no Ceará, no Distrito Federal, no Espírito Santo e em São Paulo.',
      'Empresas e prefeituras têm páginas próprias, que vão receber novas ferramentas.',
    ],
    links: PROJECT_LINKS,
  },
  {
    title: 'De onde vêm os números',
    text: [
      'Das interrupções que as distribuidoras informam à ANEEL, a agência federal que regula a energia elétrica, e dos dados da rede que elas entregam à agência. São dados públicos.',
      'No Ceará, a perspectiva da quadra chuvosa usa também os dados públicos de chuva e temperatura da FUNCEME, a fundação de meteorologia do estado, e o acompanhamento do El Niño da NOAA, a agência de clima dos Estados Unidos.',
      'Na calculadora de energia solar, o consumo dos aparelhos vem das etiquetas do Inmetro, o instituto federal que cuida delas. Os que não têm etiqueta vêm da Cemig e dos fabricantes. O sol de cada cidade vem da NASA, a agência espacial dos Estados Unidos, e o preço da energia, da ANEEL.',
      'A ANEEL publica com cerca de dois meses de atraso. Por isso o site mostra o que já aconteceu, e não o que está acontecendo agora.',
      'Os números são estimativas. Não são os indicadores oficiais nem um aviso de que vai faltar luz.',
    ],
  },
  {
    title: 'O que ele não faz',
    text: ['Não registramos a falta de luz, não avisamos a distribuidora e não sabemos quando a luz volta.'],
    links: [{ href: outageHash(), text: OUTAGE_TITLE }],
  },
  {
    title: 'Quem faz',
    text: [
      INDEPENDENCE,
      'Quem desenvolve é a Alpha Pixel Studio. O código está publicado: qualquer pessoa pode ler como as contas são feitas.',
    ],
    links: [
      { href: API_CODE_URL, text: 'Código dos dados e das contas' },
      { href: FRONT_CODE_URL, text: 'Código do site' },
    ],
  },
  {
    title: 'Como ele se mantém',
    text: [
      'O uso é gratuito e não pede cadastro. Para ajudar nos custos, a aba Produtos tem links de afiliado e de anunciantes, sempre marcados como publicidade.',
      'A publicidade não muda nenhum número nem texto do site.',
    ],
  },
  {
    title: 'Fale com a gente',
    text: ['Tem uma dúvida, uma sugestão ou achou um número estranho? Escreva para nós.'],
    links: [
      { href: `mailto:${CONTACT_EMAIL}`, text: CONTACT_EMAIL },
      { href: INSTAGRAM_URL, text: 'Instagram do Luzômetro' },
    ],
  },
];
