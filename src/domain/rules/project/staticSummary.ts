import { CONTACT_EMAIL } from '../privacy/policy.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { PROJECT_SECTIONS, PROJECT_TITLE } from './project.ts';

/** Página estática do projeto (`/sobre`), para quem a lê antes ou sem o JavaScript. */
export function projectSummary(): StaticSummary {
  return {
    title: `${PROJECT_TITLE} · Luzômetro`,
    description: 'O que é o Luzômetro, de onde vêm os dados, quem faz, como ele se mantém e como falar com a gente.',
    heading: PROJECT_TITLE,
    paragraphs: [
      // O título que já é uma frase não leva dois-pontos.
      ...PROJECT_SECTIONS.map(({ title, text, closing }) => [`${title}${title.endsWith('.') ? '' : ':'}`, ...text, ...(closing === undefined ? [] : [closing])].join(' ')),
      `Contato: ${CONTACT_EMAIL}`,
    ],
    link: { href: '/', text: 'Ver como é a energia na sua cidade' },
  };
}
