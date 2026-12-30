import type { CityComparison } from '../../domain/rules/compare/comparison.ts';

/**
 * As horas das duas cidades, em barras de mesma escala e mesma cor: o tamanho já diz qual teve mais. Na caixa estreita, a
 * barra desce para baixo do nome e do número.
 */
export function CompareBars({ rows, labelledBy }: { rows: CityComparison['bars']['rows']; labelledBy: string }) {
  return (
    <ul aria-labelledby={labelledBy} className="grid gap-4 @min-[30rem]:grid-cols-[auto_minmax(0,1fr)_auto]">
      {rows.map(({ name, text, share }) => (
        <li
          key={name}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 @min-[30rem]:col-span-3 @min-[30rem]:grid-cols-subgrid"
        >
          <span className="col-start-1">{name}</span>
          <svg aria-hidden="true" className="col-span-full row-start-2 h-5 w-full @min-[30rem]:col-start-2 @min-[30rem]:col-end-3 @min-[30rem]:row-start-1">
            <rect width="100%" height="100%" rx="4" className="fill-track" />
            <rect width={`${Math.round(share * 1000) / 10}%`} height="100%" rx="4" className="fill-data" />
          </svg>
          <strong className="col-start-2 @min-[30rem]:col-start-3">{text}</strong>
        </li>
      ))}
    </ul>
  );
}
