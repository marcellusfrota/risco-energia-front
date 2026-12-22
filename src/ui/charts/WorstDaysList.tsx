import { useId } from 'react';
import { formatDate } from '../../domain/format/dates.ts';
import { formatShare } from '../../domain/format/numbers.ts';
import type { WorstDay } from '../../domain/models/distributorSeries.ts';

/** A API manda os 10 piores dias; a tela mostra só os 5 primeiros, sem botão (QA de 2026-12-22). */
const SHOWN_DAYS = 5;

/** Os dias com mais horas sem energia, com a parte das horas do período que caiu em cada um. */
export function WorstDaysList({ days }: { days: readonly WorstDay[] }) {
  const id = useId();
  const shown = days.slice(0, SHOWN_DAYS);
  const title = shown.length === 1 ? 'O pior dia' : `Os ${shown.length} piores dias`;
  return (
    <div>
      <h3 id={id} className="mb-1 text-rot font-bold">{title}</h3>
      <ol aria-labelledby={id}>
        {shown.map((d) => (
          <li key={d.day} className="flex justify-between gap-4 border-b border-line py-[0.55rem]">
            <span className="font-bold tabular-nums">{formatDate(d.day)}</span>
            <span className="whitespace-nowrap text-ink-2 tabular-nums">{`${formatShare(d.share)} das horas`}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
