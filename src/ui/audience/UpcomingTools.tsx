import { useId } from 'react';
import { UPCOMING_TITLE, type UpcomingTool } from '../../domain/rules/audience/audiences.ts';
import { SoonTag } from '../components/SoonTag.tsx';
import { SECTION_TITLE } from '../components/TextSections.tsx';

/** As ferramentas que ainda vão entrar, em cartões tracejados como o da tela inicial. */
export function UpcomingTools({ tools }: { tools: readonly UpcomingTool[] }) {
  const id = useId();
  return (
    <div className="grid gap-4">
      <h2 id={id} className={SECTION_TITLE}>{UPCOMING_TITLE}</h2>
      <ul aria-labelledby={id} className={`grid gap-4 ${tools.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {tools.map((tool) => (
          <li key={tool.title} className="grid content-start gap-2 rounded-card border-2 border-dashed border-ink-2/50 bg-white-soft p-5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h3 className="text-rot font-bold">{tool.title}</h3>
              <SoonTag />
            </div>
            <p className="text-note text-pretty">{tool.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
