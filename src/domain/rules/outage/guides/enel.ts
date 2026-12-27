import type { OutageGuide } from '../../../models/outageGuide.ts';
import { accessible, ALL_DAY, BUSINESS_HOURS, BUSINESS_HOURS_NO_HOLIDAYS, phone, site, sms, whatsapp } from './channels.ts';

const PLANS =
  'https://www.enel.com.br/content/dam/enel-br/megamenu/' +
  'diretrizes-para-gerenciamento-de-emerg%C3%AAncia-e-crise-no-sistema-el%C3%A9trico/2026/';
/** O mesmo WhatsApp nas duas páginas da Enel; a nota responde a quem estranha o DDD do Rio. */
const WHATSAPP = whatsapp('(21) 99601-9608', 'O DDD é 21 mesmo: a Enel usa este número no Ceará e em São Paulo.');
const APP = 'entre na sua conta, abra Serviços e escolha Informar falta de energia.';
const OMBUDSMAN = { label: 'Enel, ouvidoria', url: 'https://www.enel.com.br/pt-saopaulo/atendimento/ouvidoria.html' };

export const ENEL_CE: OutageGuide = {
  code: 'enel_ce',
  name: 'Enel CE',
  state: 'ce',
  channels: [
    WHATSAPP,
    phone('0800 285 0196', ALL_DAY),
    site('Agência Virtual', 'https://www.enel.com.br/pt-ceara/login.html', 'Pede login.'),
    accessible('0800 280 1887'),
  ],
  app: APP,
  ombudsman: { phone: '0800 280 4100', hours: BUSINESS_HOURS_NO_HOLIDAYS },
  sources: [
    { label: 'Enel Ceará, falta de luz', url: 'https://www.enel.com.br/pt-ceara/conheca-os-canais-para-comunicar-falta-de-luz.html' },
    { label: 'Enel Ceará, plano de comunicação de 2026', url: `${PLANS}20260827-plano-de-comunicacao-contingencias-enel-ce.pdf` },
    OMBUDSMAN,
  ],
  checkedOn: '2026-12-27',
};

export const ENEL_SP: OutageGuide = {
  code: 'enel_sp',
  name: 'Enel SP',
  state: 'sp',
  channels: [
    WHATSAPP,
    phone('0800 72 72 196', ALL_DAY),
    site('Aviso de falta de luz', 'https://portalhome.eneldistribuicaosp.com.br/#/sem-luz/publico/localizar'),
    sms('27373', 'Grátis. Escreva LUZ e o número da instalação, que está na conta. Exemplo: LUZ012345678.'),
    accessible('0800 77 28 626', ALL_DAY),
  ],
  app: APP,
  ombudsman: { phone: '0800 72 73 110', hours: BUSINESS_HOURS },
  sources: [
    { label: 'Enel São Paulo, falta de luz', url: 'https://www.enel.com.br/pt-saopaulo/Para_Voce/manutencao-programada.html' },
    { label: 'Enel São Paulo, atendimento', url: 'https://www.enel.com.br/pt-saopaulo/atendimento/atendimento-para-sua-casa.html' },
    { label: 'Enel São Paulo, plano de comunicação de 2026', url: `${PLANS}20260827-plano-de-comunicacao-contingencias-enel-sp.pdf` },
    OMBUDSMAN,
  ],
  checkedOn: '2026-12-27',
};
