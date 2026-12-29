import type { Amount } from '../../domain/rules/solar/facts.ts';

/** O gasto de hoje por mês, por ano e em 10 anos, lado a lado. */
export function BillAmounts({ amounts }: { amounts: readonly Amount[] }) {
  if (amounts.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-10 gap-y-3">
      {amounts.map(({ value, detail }) => (
        <li key={detail} className="grid max-w-44 content-start">
          <span className="font-title text-[1.75rem] leading-tight font-bold">{value}</span>
          <span className="text-note text-ink-2">{detail}</span>
        </li>
      ))}
    </ul>
  );
}
