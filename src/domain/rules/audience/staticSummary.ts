import { PROJECT_HASH, SEARCH_HASH } from '../addresses.ts';
import { CONTACT_EMAIL } from '../privacy/policy.ts';
import { PROJECT_TITLE } from '../project/project.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { COMING_SOON } from '../tools.ts';
import type { Audience } from './audiences.ts';

/** O endereço da página estática de um `#`: `#direitos` é `/direitos`; a busca fica na tela inicial. */
const pathOf = (hash: string) => (hash === SEARCH_HASH ? '/' : `/${hash.slice(1)}`);

/** Página estática de um público (`/empresas`, `/prefeituras`), para quem a lê antes ou sem o JavaScript. */
export function audienceSummary({ title, documentTitle, description, lead, ready, upcoming, sections }: Audience): StaticSummary {
  return {
    title: `${documentTitle} · Luzômetro`,
    description,
    heading: title,
    // Sem a etiqueta da tela, cada ferramenta diz que ainda não existe.
    intro: [...lead, ...ready.map((tool) => `${tool.title} ${tool.text}`), ...upcoming.map((tool) => `${COMING_SOON}: ${tool.title}. ${tool.text}`)],
    links: [...ready.map((tool) => tool.link), ...sections.flatMap((section) => section.links ?? [])]
      .filter(({ href }) => href.startsWith('#'))
      .map(({ href, text }) => ({ href: pathOf(href), text })),
    paragraphs: [
      ...sections.map((section) => `${section.title}: ${section.text.join(' ')}`),
      `Contato: ${CONTACT_EMAIL}`,
    ],
    link: { href: pathOf(PROJECT_HASH), text: PROJECT_TITLE },
  };
}
