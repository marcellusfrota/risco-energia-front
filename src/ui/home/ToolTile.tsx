import { COMING_SOON, type Tool } from '../../domain/rules/tools.ts';
import { Icon } from '../components/Icon.tsx';
import type { IconName } from '../components/iconShapes.tsx';

const ICONS: Readonly<Record<Tool['id'], IconName>> = { outage: 'raio', duration: 'relogio', solar: 'solar' };

// Quadrado quando cabem os três lado a lado (`ToolsPanel`); na tela estreita ou com a letra aumentada, uma linha.
const TILE =
  'relative flex w-full items-center gap-3 rounded-card border-2 px-4 py-3 text-left text-note leading-tight font-bold ' +
  '@min-[20.5rem]:aspect-square @min-[20.5rem]:flex-col @min-[20.5rem]:gap-1 @min-[20.5rem]:px-1 @min-[20.5rem]:pt-2.5 ' +
  '@min-[20.5rem]:pb-0 @min-[20.5rem]:text-center @min-[34rem]:gap-2 @min-[34rem]:pt-[18%]';

const ICON = 'size-7 @min-[34rem]:size-11';

// Em cima da borda: não tira espaço do texto.
const TAG =
  'absolute top-0 right-3 -translate-y-2/3 rounded-full bg-ink-2 px-2 py-0.5 text-[0.8125rem] leading-tight text-white ' +
  '@min-[20.5rem]:right-auto';

/** Botão quadrado de uma ferramenta; a que ainda não existe aparece tracejada e não clica. */
export function ToolTile({ tool }: { tool: Tool }) {
  if (tool.href === null) {
    return (
      <button type="button" disabled className={`${TILE} border-dashed border-ink-2/50 text-ink-2`}>
        <Icon name={ICONS[tool.id]} className={ICON} />
        <span>{tool.title}</span>{' '}
        <span className={TAG}>{COMING_SOON}</span>
      </button>
    );
  }
  return (
    <a href={tool.href} className={`${TILE} border-data bg-white text-data no-underline hover:bg-data hover:text-white`}>
      <Icon name={ICONS[tool.id]} className={ICON} />
      <span>{tool.title}</span>
    </a>
  );
}
