import { useEffect, useId, useRef, useState } from 'react';
import { formatDate } from '../../domain/format/dates.ts';
import { formatShare } from '../../domain/format/numbers.ts';
import type { WorstDay } from '../../domain/models/distributorSeries.ts';
import { SHOW_ALL_BUTTON } from '../components/buttons.ts';

/** Dias à vista antes do botão: com os 10, a lista abria alta demais (QA de 2026-12-22). */
const FIRST_DAYS = 5;

/**
 * Os dias com mais horas sem energia, com a parte das horas do período que caiu em cada um. Começa
 * com os 5 primeiros; o botão mostra os outros e leva o foco ao primeiro que apareceu, como nas tabelas.
 */
export function WorstDaysList({ days }: { days: readonly WorstDay[] }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const firstRevealed = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (expanded) firstRevealed.current?.focus();
  }, [expanded]);
  const title = days.length === 1 ? 'O pior dia' : `Os ${days.length} piores dias`;
  const shown = expanded ? days : days.slice(0, FIRST_DAYS);
  return (
    <div className="grid gap-4">
      <div>
        <h3 id={id} className="mb-1 text-rot font-bold">{title}</h3>
        <ol aria-labelledby={id}>
          {shown.map((d, i) => (
            <li
              key={d.day}
              ref={i === FIRST_DAYS ? firstRevealed : undefined}
              tabIndex={i === FIRST_DAYS ? -1 : undefined}
              className="flex justify-between gap-4 border-b border-line py-[0.55rem]"
            >
              <span className="font-bold tabular-nums">{formatDate(d.day)}</span>
              <span className="whitespace-nowrap text-ink-2 tabular-nums">{`${formatShare(d.share)} das horas`}</span>
            </li>
          ))}
        </ol>
      </div>
      {!expanded && days.length > FIRST_DAYS && (
        <button type="button" onClick={() => { setExpanded(true); }} className={SHOW_ALL_BUTTON}>
          {`Mostrar os ${days.length} dias`}
        </button>
      )}
    </div>
  );
}
