import type { OutageGuide } from '../../../models/outageGuide.ts';
import { accessible, ALL_DAY, BUSINESS_HOURS_NO_HOLIDAYS, phone, site, whatsapp } from './channels.ts';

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

/**
 * WhatsApp e telefone têm o mesmo número. A busca na web traz outro WhatsApp, que não está em nenhuma página
 * dela. O portal entra com a ressalva: nenhuma página diz que ele aceita o aviso de falta de luz.
 */
export const SANTA_MARIA: OutageGuide = {
  code: 'santa_maria',
  name: 'Santa Maria',
  state: 'es',
  channels: [
    whatsapp('0800 970 9196', 'O canal se chama "Chama a Mari".'),
    phone('0800 970 9196', 'Atendimento comercial e emergência.'),
    site(
      'Portal do Cliente',
      'https://portal.elfsm.com.br/portal',
      'Pede login. A Santa Maria não diz se ele aceita aviso de falta de luz: prefira o WhatsApp ou o telefone.',
    ),
    accessible('0800 727 2299'),
  ],
  ombudsman: { phone: '0800 707 0909', hours: BUSINESS_HOURS_NO_HOLIDAYS },
  sources: [
    { label: 'Santa Maria, fale conosco', url: 'https://portal.elfsm.com.br/fale-conosco/' },
    { label: 'Santa Maria, ouvidoria', url: 'https://portal.elfsm.com.br/ouvidoria/' },
  ],
  checkedOn: '2026-12-28',
};
