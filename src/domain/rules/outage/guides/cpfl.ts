import type { OutageGuide } from '../../../models/outageGuide.ts';
import { accessible, BUSINESS_HOURS_NO_HOLIDAYS, phone, site, sms, whatsapp } from './channels.ts';

interface Own {
  readonly code: string;
  readonly name: string;
  readonly phone: string;
  readonly sms: string;
  readonly ombudsman: string;
}

/** As três distribuidoras da CPFL em SP dividem o site e o WhatsApp; telefone, SMS e ouvidoria são de cada uma. */
const cpfl = (own: Own): OutageGuide => ({
  code: own.code,
  name: own.name,
  state: 'sp',
  channels: [
    whatsapp('(19) 99908-8888', 'Escolha Falta de Energia.'),
    phone(own.phone),
    site('Aviso de falta de energia', 'https://servicosonline.cpfl.com.br/agencia-webapp/#/falta-energia'),
    sms(own.sms, 'Escreva só o seu código, que está na conta de luz.'),
    accessible('0800 774 41 20', 'Precisa de aparelho adaptado.'),
  ],
  ombudsman: { phone: own.ombudsman, hours: BUSINESS_HOURS_NO_HOLIDAYS },
  sources: [
    { label: 'CPFL, falta de energia', url: 'https://www.cpfl.com.br/falta-de-energia' },
    { label: 'CPFL, telefones', url: 'https://www.cpfl.com.br/nossos-telefones' },
    { label: 'CPFL, WhatsApp', url: 'https://www.cpfl.com.br/atendimento-whatsapp' },
    { label: 'CPFL, ouvidoria', url: 'https://cpfl.com.br/node/2106' },
  ],
  checkedOn: '2026-12-27',
});

export const CPFL_PAULISTA = cpfl({
  code: 'cpfl_paulista', name: 'CPFL Paulista', phone: '0800 010 10 10', sms: '27351', ombudsman: '0800 770 27 35',
});
export const CPFL_PIRATININGA = cpfl({
  code: 'cpfl_piratininga', name: 'CPFL Piratininga', phone: '0800 010 25 70', sms: '27304', ombudsman: '0800 055 78 78',
});
export const CPFL_SANTA_CRUZ = cpfl({
  code: 'cpfl_santa_cruz', name: 'CPFL Santa Cruz', phone: '0800 772 21 96', sms: '26805', ombudsman: '0800 772 21 94',
});
