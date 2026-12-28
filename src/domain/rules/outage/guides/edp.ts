import type { OutageGuide } from '../../../models/outageGuide.ts';
import { accessible, ALL_DAY, BUSINESS_HOURS, BUSINESS_HOURS_NO_HOLIDAYS, phone, site, whatsapp } from './channels.ts';

/** O mesmo endereço nos dois estados: a página pede o estado ao abrir. */
const SITE = site('Comunicar falta de energia', 'https://www.edponline.com.br/servicos-externos/falta-energia');

export const EDP_ES: OutageGuide = {
  code: 'edp_es',
  name: 'EDP ES',
  state: 'es',
  channels: [
    whatsapp('(27) 99772-2549'),
    phone('0800 721 0707', ALL_DAY),
    SITE,
    accessible('0800 727 2655', ALL_DAY),
  ],
  ombudsman: { phone: '0800 721 3321', hours: BUSINESS_HOURS_NO_HOLIDAYS },
  sources: [
    {
      label: 'EDP, canais de atendimento (escolha Espírito Santo)',
      url: 'https://www.edp.com.br/atendimento/canais-de-atendimento/',
    },
  ],
  checkedOn: '2026-12-28',
};

/** O SMS ficou de fora: a página da EDP dá dois textos diferentes para a mesma mensagem. */
export const EDP_SP: OutageGuide = {
  code: 'edp_sp',
  name: 'EDP SP',
  state: 'sp',
  channels: [
    whatsapp('(11) 93465-2888', 'Escolha Falta de Energia.'),
    phone('0800 721 0123', ALL_DAY),
    SITE,
    accessible('0800 727 2872'),
  ],
  ombudsman: { phone: '0800 721 0201', hours: BUSINESS_HOURS },
  sources: [
    { label: 'EDP, central de atendimento', url: 'https://solucoes.edp.com.br/central-de-atendimento/' },
    { label: 'EDP São Paulo, guia de atendimento', url: 'https://www.edp.com.br/media/uhpmkjkx/guia-digital-sp.pdf' },
  ],
  checkedOn: '2026-12-28',
};
