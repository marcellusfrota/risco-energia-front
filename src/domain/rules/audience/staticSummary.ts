import { PROJECT_HASH, SEARCH_HASH } from '../addresses.ts';
import { CONTACT_EMAIL } from '../privacy/policy.ts';
import { PROJECT_TITLE } from '../project/project.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { UPCOMING_TITLE, type Audience } from './audiences.ts';

/** O endereço da página estática de um `#`: `#direitos` é `/direitos`; a busca fica na tela inicial. */
const pathOf = (hash: string) => (hash === SEARCH_HASH ? '/' : `/${hash.slice(1)}`);

/** Página estática de um público (`/empresas`, `/prefeituras`), para quem a lê antes ou sem o JavaScript. */
export function audienceSummary({ title, documentTitle, description, lead, upcoming, sections }: Audience): StaticSummary {
  return {
    title: `${documentTitle} · Luzômetro`,
    description,
    heading: title,
    intro: [...lead, `${UPCOMING_TITLE}: ${upcoming.map((tool) => `${tool.title}. ${tool.text}`).join(' ')}`],
    links: sections
      .flatMap((section) => section.links ?? [])
      .filter(({ href }) => href.startsWith('#'))
      .map(({ href, text }) => ({ href: pathOf(href), text })),
    paragraphs: [
      ...sections.map((section) => `${section.title}: ${section.text.join(' ')}`),
      `Contato: ${CONTACT_EMAIL}`,
    ],
    link: { href: pathOf(PROJECT_HASH), text: PROJECT_TITLE },
  };
}
