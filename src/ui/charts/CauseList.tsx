import { formatPercent } from '../../domain/format/numbers.ts';
import { capitalize } from '../../domain/format/text.ts';
import type { CauseItem } from '../../domain/rules/causes.ts';
import { Icon } from '../components/Icon.tsx';
import { causeIconName } from '../components/causeIcon.ts';

/** Causas com o valor escrito e uma barra de apoio (a barra só repete o número). */
export function CauseList({ causes }: { causes: readonly CauseItem[] }) {
  return (
    <ul className="grid gap-5">
      {causes.map((c) => (
        <li key={c.key} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-[0.3rem]">
          <Icon name={causeIconName(c.category)} className="size-[1.9rem]" />
          <span className="font-bold">{c.name}</span>
          <span className="font-title text-[1.6rem] font-bold">{formatPercent(c.share)}</span>
          <span className="col-[2/-1] text-note text-ink-2">{`${capitalize(c.examples)}.`}</span>
          <span aria-hidden="true" className="col-[2/-1] h-[0.6rem] overflow-hidden rounded-full bg-track">
            <span
              className="block h-full rounded-full bg-data forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none"
              style={{ inlineSize: `${Math.max(0, Math.min(1, c.share)) * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
