import type { Tool } from '../../domain/rules/tools.ts';
import { Icon } from '../components/Icon.tsx';
import type { IconName } from '../components/iconShapes.tsx';

const ICONS: Readonly<Record<Tool['id'], IconName>> = { outage: 'raio', duration: 'relogio', solar: 'solar' };

// No celular, os três lado a lado (`ToolsPanel`) com a mesma altura, a do texto mais comprido; na tela larga, quadrados; na
// tela estreita ou com a letra aumentada, uma linha.
const TILE =
  'flex w-full items-center gap-3 rounded-card border-2 px-4 py-3 text-left text-note leading-tight font-bold ' +
  '@min-[20.5rem]:h-full @min-[20.5rem]:flex-col @min-[20.5rem]:gap-2 @min-[20.5rem]:px-1 @min-[20.5rem]:text-center ' +
  '@min-[34rem]:aspect-square @min-[34rem]:pt-[18%] @min-[34rem]:pb-0';

const ICON = 'size-10 @min-[20.5rem]:size-12';

/** Botão quadrado de uma ferramenta. */
export function ToolTile({ tool }: { tool: Tool }) {
  return (
    <a href={tool.href} className={`${TILE} border-data bg-white text-data no-underline hover:bg-data hover:text-white`}>
      <Icon name={ICONS[tool.id]} className={ICON} />
      <span>{tool.title}</span>
    </a>
  );
}
