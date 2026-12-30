import { useId } from 'react';
import type { ReadyTool } from '../../domain/rules/audience/audiences.ts';
import { PageLink } from '../components/PageLink.tsx';
import { SECTION_TITLE } from '../components/TextSections.tsx';

function ReadyCard({ tool }: { tool: ReadyTool }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-card border-2 border-data bg-white p-[min(1.25rem,5vw)]"
    >
      <div className="grid min-w-0 flex-[1_1_18rem] gap-2">
        <h2 id={id} className={SECTION_TITLE}>{tool.title}</h2>
        <p className="text-rot text-pretty">{tool.text}</p>
      </div>
      <PageLink href={tool.link.href} solid>{tool.link.text}</PageLink>
    </section>
  );
}

/** As ferramentas que já funcionam, em cartões de borda cheia. O tracejado fica para as que ainda vão entrar. */
export function ReadyTools({ tools }: { tools: readonly ReadyTool[] }) {
  return tools.map((tool) => <ReadyCard key={tool.title} tool={tool} />);
}
