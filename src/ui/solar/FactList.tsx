import { keepUnits } from '../../domain/format/text.ts';
import type { Fact } from '../../domain/rules/solar/facts.ts';

/** O que a casa pede: painéis, conta, bateria e inversor. */
export function FactList({ facts }: { facts: readonly Fact[] }) {
  return (
    <ul className="grid gap-4">
      {facts.map(({ id, value, detail }) => (
        <li key={id} className="grid border-l-4 border-data pl-4">
          <span className="font-title text-[1.5rem] leading-tight font-bold">{keepUnits(value)}</span>
          <span className="text-note text-ink-2">{keepUnits(detail)}</span>
        </li>
      ))}
    </ul>
  );
}
