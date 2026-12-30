import type { ReportYears } from '../../domain/rules/report/comparison.ts';

/**
 * As horas de dois anos, em barras de mesma escala. São desenho (SVG), e não fundo de caixa: o navegador deixa o fundo
 * fora do papel. Na folha estreita, a barra desce para baixo do ano e do número.
 */
export function YearBars({ bars, labelledBy }: { bars: ReportYears['bars']; labelledBy: string }) {
  return (
    <ul aria-labelledby={labelledBy} className="grid gap-2 @min-[22rem]:grid-cols-[auto_minmax(0,1fr)_auto] @min-[22rem]:gap-x-3">
      {bars.map(({ year, text, share }, i) => (
        <li
          key={year}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 @min-[22rem]:col-span-3 @min-[22rem]:grid-cols-subgrid"
        >
          <span>{year}</span>
          <svg aria-hidden="true" className="col-span-2 row-start-2 h-4 w-full @min-[22rem]:col-span-1 @min-[22rem]:row-start-1">
            <rect
              width={`${Math.round(share * 1000) / 10}%`}
              height="100%"
              rx="4"
              className={i === bars.length - 1 ? 'fill-data' : 'fill-data-support'}
            />
          </svg>
          <strong>{text}</strong>
        </li>
      ))}
    </ul>
  );
}
