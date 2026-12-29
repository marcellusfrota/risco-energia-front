import type { Amount } from '../../domain/rules/solar/facts.ts';

/** O gasto de hoje na folha impressa: os três valores lado a lado, sem moldura, para não gastar tinta. */
export function BillAmounts({ amounts }: { amounts: readonly Amount[] }) {
  if (amounts.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-10 gap-y-3">
      {amounts.map(({ id, value, detail }) => (
        <li key={id} className="grid max-w-44 content-start">
          <span className="font-title text-[1.75rem] leading-tight font-bold">{value}</span>
          <span className="text-note text-ink-2">{detail}</span>
        </li>
      ))}
    </ul>
  );
}
