import { homeTools, TOOLS_TITLE } from '../../domain/rules/tools.ts';
import { useOutageHref } from '../outage/OutageEntry.tsx';
import { ToolTile } from './ToolTile.tsx';

/**
 * Quadro das ferramentas na tela inicial, com fundo próprio para não parecer parte da pesquisa. No celular ele vai de
 * uma borda à outra da tela, para caberem os três botões lado a lado.
 */
export function ToolsPanel() {
  const tools = homeTools(useOutageHref());
  return (
    <section
      aria-labelledby="titulo-ferramentas"
      className="@container bg-bg-week px-3 py-6 max-sm:-mx-(--page-margin) sm:rounded-card sm:px-6"
    >
      <div className="grid grid-cols-1 gap-5 @min-[40rem]:grid-cols-[1fr_auto] @min-[40rem]:items-center @min-[40rem]:gap-6">
        <h2 id="titulo-ferramentas" className="font-title text-[1.35rem] leading-[1.2] font-semibold text-balance max-sm:px-3">
          {TOOLS_TITLE}
        </h2>
        <ul className="grid grid-cols-1 gap-3 @min-[20.5rem]:gap-2 @min-[20.5rem]:grid-cols-3 @min-[34rem]:gap-4 @min-[40rem]:grid-cols-[repeat(3,9.5rem)]">
          {tools.map((tool) => (
            <li key={tool.id}>
              <ToolTile tool={tool} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
