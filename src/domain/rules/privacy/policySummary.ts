import { formatDate } from '../../format/dates.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { CONTACT_EMAIL, POLICY_CHANGES, POLICY_LEAD, POLICY_SECTIONS, POLICY_SINCE, POLICY_TITLE } from './policy.ts';

/** Página estática da política (`/privacidade`), para quem a lê antes ou sem o JavaScript. */
export function policySummary(): StaticSummary {
  return {
    title: `${POLICY_TITLE} · Luzômetro`,
    description: 'O que o Luzômetro registra, por quanto tempo e o que não guarda, no site e no conector para assistentes.',
    heading: POLICY_TITLE,
    paragraphs: [
      POLICY_LEAD,
      ...POLICY_SECTIONS.map((section) => `${section.title}: ${section.text.join(' ')}`),
      `Contato: ${CONTACT_EMAIL}`,
      `Em vigor desde ${formatDate(POLICY_SINCE)}. ${POLICY_CHANGES}`,
    ],
    link: { href: '/', text: 'Ver como é a energia na sua cidade' },
  };
}
