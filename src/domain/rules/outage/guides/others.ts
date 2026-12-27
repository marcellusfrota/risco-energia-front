import type { OutageGuide } from '../../../models/outageGuide.ts';
import { accessible, ALL_DAY, BUSINESS_HOURS, phone, site, whatsapp } from './channels.ts';

/** O SMS ficou de fora: a página da EDP dá dois textos diferentes para a mesma mensagem. */
export const EDP_SP: OutageGuide = {
  code: 'edp_sp',
  name: 'EDP SP',
  state: 'sp',
  channels: [
    whatsapp('(11) 93465-2888', 'Escolha Falta de Energia.'),
    phone('0800 721 0123', ALL_DAY),
    site('Comunicar falta de energia', 'https://www.edponline.com.br/servicos-externos/falta-energia'),
    accessible('0800 727 2872'),
  ],
  ombudsman: { phone: '0800 721 0201', hours: BUSINESS_HOURS },
  sources: [
    { label: 'EDP São Paulo, serviços para a casa', url: 'https://www.edp.com.br/distribuicao-sp/para-sua-casa' },
    { label: 'EDP São Paulo, guia de atendimento', url: 'https://www.edp.com.br/media/uhpmkjkx/guia-digital-sp.pdf' },
  ],
  checkedOn: '2026-12-27',
};

export const ELEKTRO: OutageGuide = {
  code: 'elektro',
  name: 'Neoenergia Elektro',
  state: 'sp',
  channels: [
    whatsapp('(19) 2122-1696', 'Mande um "Oi" e escolha Falta de Energia. Pede o número da unidade consumidora (UC) e o CPF do titular.'),
    phone('0800 701 0102', ALL_DAY),
    site('Agência Virtual', 'https://agenciavirtual.neoenergia.com/#/login', 'Pede login.'),
    accessible('0800 701 0155', 'Com intérprete de Libras ou aparelho adaptado.'),
  ],
  app: 'Entre na sua conta, escolha o endereço, abra o Menu e toque em Falta de Energia ou Iluminação Pública.',
  ombudsman: { phone: '0800 012 4050', hours: BUSINESS_HOURS },
  sources: [
    { label: 'Neoenergia Elektro, falta de energia', url: 'https://www.neoenergia.com/web/sp/falta-de-energia' },
    { label: 'Neoenergia Elektro, canais de atendimento', url: 'https://www.neoenergia.com/web/sp/sua-casa/canais-de-atendimento' },
  ],
  checkedOn: '2026-12-27',
};

/** Ouvidoria sem telefone: o número só apareceu em resultado de busca, e o site recusa a leitura automática. */
export const ENERGISA_SUL_SUDESTE: OutageGuide = {
  code: 'energisa_sul_sudeste',
  name: 'Energisa Sul-Sudeste',
  state: 'sp',
  channels: [
    whatsapp('(18) 99120-3365'),
    phone('0800 701 0326', ALL_DAY),
    site('Site da Energisa', 'https://www.energisa.com.br/', 'No menu, procure Informar Falta de Energia.'),
  ],
  ombudsman: null,
  sources: [
    { label: 'Energisa, WhatsApp por estado', url: 'https://www.energisa.com.br/gisa' },
    { label: 'Energisa, contatos', url: 'https://ri.energisa.com.br/en/servicos-de-ri/ir-contact/' },
  ],
  checkedOn: '2026-12-27',
};
