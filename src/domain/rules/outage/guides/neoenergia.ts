import type { OutageGuide } from '../../../models/outageGuide.ts';
import { accessible, ALL_DAY, BUSINESS_HOURS, phone, site, whatsapp } from './channels.ts';

/** As duas distribuidoras têm a mesma mensagem de WhatsApp e a mesma linha para pessoas surdas. */
const WHATSAPP_NOTE =
  'Mande um "Oi" e escolha Falta de Energia. Pede o número da unidade consumidora (UC) e o CPF do titular.';
const ACCESSIBLE = accessible('0800 701 0155', 'Com intérprete de Libras ou aparelho adaptado.');

export const NEOENERGIA_BRASILIA: OutageGuide = {
  code: 'neoenergia_brasilia',
  name: 'Neoenergia Brasília',
  state: 'df',
  channels: [
    whatsapp('(61) 3465-9318', WHATSAPP_NOTE),
    phone('116', `${ALL_DAY}. De fora do Distrito Federal, ligue 0800 061 0196.`),
    site('Agência Virtual', 'https://agenciavirtual.neoenergiabrasilia.com.br/', 'Pede login.'),
    ACCESSIBLE,
  ],
  app: 'entre em Acesso, toque no ícone central e escolha Sinalizar Falta de Energia.',
  ombudsman: { phone: '0800 644 6116', hours: BUSINESS_HOURS },
  sources: [
    { label: 'Neoenergia Brasília, falta de energia', url: 'https://www.neoenergia.com/web/brasilia/falta-de-energia' },
    {
      label: 'Neoenergia Brasília, canais de atendimento',
      url: 'https://www.neoenergia.com/web/brasilia/sua-casa/canais-de-atendimento',
    },
  ],
  checkedOn: '2026-12-28',
};

export const ELEKTRO: OutageGuide = {
  code: 'elektro',
  name: 'Neoenergia Elektro',
  state: 'sp',
  channels: [
    whatsapp('(19) 2122-1696', WHATSAPP_NOTE),
    phone('0800 701 0102', ALL_DAY),
    site('Agência Virtual', 'https://agenciavirtual.neoenergia.com/#/login', 'Pede login.'),
    ACCESSIBLE,
  ],
  app: 'entre na sua conta, escolha o endereço, abra o Menu e toque em Falta de Energia ou Iluminação Pública.',
  ombudsman: { phone: '0800 012 4050', hours: BUSINESS_HOURS },
  sources: [
    { label: 'Neoenergia Elektro, falta de energia', url: 'https://www.neoenergia.com/web/sp/falta-de-energia' },
    { label: 'Neoenergia Elektro, canais de atendimento', url: 'https://www.neoenergia.com/web/sp/sua-casa/canais-de-atendimento' },
  ],
  checkedOn: '2026-12-27',
};
