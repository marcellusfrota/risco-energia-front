import { INDEPENDENCE } from '../independence.ts';
import type { StaticSummary } from '../staticSummary.ts';
import {
  ASSISTANT_EXAMPLES, ASSISTANT_LEAD, ASSISTANT_OTHERS, ASSISTANT_PRIVACY, ASSISTANT_STEPS, ASSISTANT_TITLE, MCP_URL,
} from './texts.ts';

/** Página estática do conector (`/mcp`), para quem a lê antes ou sem o JavaScript. */
export function assistantSummary(): StaticSummary {
  return {
    title: `${ASSISTANT_TITLE} · Luzômetro`,
    description:
      'Conecte o Luzômetro ao Claude e pergunte sobre falta de luz na sua cidade, como avisar a distribuidora e os seus direitos. Gratuito e sem login.',
    heading: ASSISTANT_TITLE,
    paragraphs: [
      ASSISTANT_LEAD,
      `Endereço do conector: ${MCP_URL}`,
      ...ASSISTANT_STEPS,
      ASSISTANT_OTHERS,
      `Perguntas para começar: ${ASSISTANT_EXAMPLES.join(' ')}`,
      ASSISTANT_PRIVACY,
      INDEPENDENCE,
    ],
    link: { href: '/', text: 'Ver como é a energia na sua cidade' },
  };
}
