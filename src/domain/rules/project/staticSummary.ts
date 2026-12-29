import { CONTACT_EMAIL } from '../privacy/policy.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { PROJECT_LEAD, PROJECT_LINKS, PROJECT_SECTIONS, PROJECT_TITLE } from './project.ts';

/** Página estática do projeto (`/sobre`), para quem a lê antes ou sem o JavaScript. */
export function projectSummary(): StaticSummary {
  return {
    title: `${PROJECT_TITLE} · Luzômetro`,
    description: 'O que é o Luzômetro, de onde vêm os números, o que ele não faz, quem faz, como ele se mantém e como falar com a gente.',
    heading: PROJECT_TITLE,
    intro: [PROJECT_LEAD],
    links: PROJECT_LINKS.map(({ href, text }) => ({ href: `/${href.slice(1)}`, text })),
    paragraphs: [
      ...PROJECT_SECTIONS.map((section) => `${section.title}: ${section.text.join(' ')}`),
      `Contato: ${CONTACT_EMAIL}`,
    ],
    link: { href: '/', text: 'Ver como é a energia na sua cidade' },
  };
}
