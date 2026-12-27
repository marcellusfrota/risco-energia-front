import { INDEPENDENCE } from '../independence.ts';
import type { StaticSummary } from '../staticSummary.ts';
import {
  ASSISTANT_EXAMPLES, ASSISTANT_LEAD, ASSISTANT_OTHERS, ASSISTANT_PRIVACY, ASSISTANT_TITLE, CONNECT_BY_ADDRESS,
  CONNECT_BY_SEARCH, MCP_URL,
} from './texts.ts';
import { WIDGET_LIMITS, WIDGET_REQUEST, WIDGET_TITLE } from './widget.ts';

/** Página estática do conector (`/mcp`), para quem a lê antes ou sem o JavaScript. */
export function assistantSummary(): StaticSummary {
  return {
    title: `${ASSISTANT_TITLE} · Luzômetro`,
    description:
      'Conecte o Luzômetro ao Claude e pergunte sobre falta de luz na sua cidade, como avisar a distribuidora e os seus direitos. Gratuito e sem login.',
    heading: ASSISTANT_TITLE,
    paragraphs: [
      ASSISTANT_LEAD,
      `${CONNECT_BY_SEARCH.title}: ${CONNECT_BY_SEARCH.steps.join(' ')}`,
      `${CONNECT_BY_ADDRESS.title}, ${MCP_URL}: ${CONNECT_BY_ADDRESS.steps.join(' ')}`,
      ASSISTANT_OTHERS,
      `Perguntas para começar: ${ASSISTANT_EXAMPLES.join(' ')}`,
      `${WIDGET_TITLE}. Peça ao Claude: “${WIDGET_REQUEST}” ${WIDGET_LIMITS}`,
      ASSISTANT_PRIVACY,
      INDEPENDENCE,
    ],
    link: { href: '/', text: 'Ver como é a energia na sua cidade' },
  };
}
