import { AUDIENCES } from '../audience/audiences.ts';
import { INDEPENDENCE } from '../independence.ts';
import { outageHash } from '../outage/links.ts';
import { CONTACT_EMAIL } from '../privacy/policy.ts';
import type { TextSection } from '../textSection.ts';
import { API_CODE_URL, FRONT_CODE_URL, INSTAGRAM_URL } from './links.ts';

export const PROJECT_TITLE = 'Sobre o projeto';

export const PROJECT_LEAD =
  'O Luzômetro mostra quanto, quando e por que falta luz em cada cidade, em linguagem simples e de graça.';

/** "Sobre o projeto" (`#sobre`): o único lugar do site que diz quem faz (pedido do usuário em 2026-12-29). */
export const PROJECT_SECTIONS: readonly TextSection[] = [
  {
    title: 'O que você encontra aqui',
    text: [
      'Nas cidades com dados suficientes: quantas horas elas ficaram sem energia, em que meses, por quais causas e em quanto tempo a luz costuma voltar. E a chance estimada de uma interrupção na próxima semana e no próximo mês.',
      'Para quem está sem luz, os canais de cada distribuidora e os direitos do consumidor.',
      'Por enquanto, só no Ceará, no Distrito Federal, no Espírito Santo e em São Paulo.',
      'Empresas e prefeituras têm páginas próprias, que vão receber novas ferramentas.',
    ],
    links: AUDIENCES.map(({ hash, name }) => ({ href: hash, text: name })),
  },
  {
    title: 'De onde vêm os números',
    text: [
      'Das interrupções que as distribuidoras informam à ANEEL, a agência federal que regula a energia elétrica, e dos dados da rede que elas entregam à agência. São dados públicos.',
      'No Ceará, a perspectiva da quadra chuvosa usa também os dados públicos de chuva e temperatura da FUNCEME, a fundação de meteorologia do estado, e o acompanhamento do El Niño da NOAA, a agência de clima dos Estados Unidos.',
      'A ANEEL publica com cerca de dois meses de atraso. Por isso o site mostra o que já aconteceu, e não o que está acontecendo agora.',
      'Os números são estimativas. Não são os indicadores oficiais nem um aviso de que vai faltar luz.',
    ],
  },
  {
    title: 'O que ele não faz',
    text: ['Não registramos a falta de luz, não avisamos a distribuidora e não sabemos quando a luz volta.'],
    links: [{ href: outageHash(), text: 'Está sem luz? Veja como avisar a distribuidora' }],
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
