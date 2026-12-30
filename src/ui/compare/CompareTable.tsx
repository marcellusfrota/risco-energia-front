import type { CityComparison, CompareRow } from '../../domain/rules/compare/comparison.ts';
import { COMPARED } from '../../domain/rules/compare/texts.ts';

interface Props {
  readonly names: CityComparison['names'];
  readonly rows: readonly CompareRow[];
  /** O nome da tabela: um texto ou o `id` do título dela. */
  readonly label?: string;
  readonly labelledBy?: string;
}

/** Duas colunas; na caixa larga, o assunto da linha ganha a dele. */
const ROW =
  'grid grid-cols-2 gap-x-4 gap-y-0.5 border-b border-line py-2.5 last:border-b-0 ' +
  '@min-[30rem]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]';
const CELL = 'border-0 p-0 text-balance whitespace-normal';
/** O canto não tem texto à vista; na caixa estreita ele sai da grade, para não empurrar os nomes das cidades. */
const CORNER = 'absolute @min-[30rem]:static';

/**
 * As duas cidades em colunas. Na caixa estreita, o assunto ocupa a linha inteira e os dois números ficam embaixo dele. A grade
 * troca o `display` da tabela; os papéis escritos mantêm a tabela para o leitor de tela.
 */
export function CompareTable({ names, rows, label, labelledBy }: Props) {
  return (
    <table role="table" aria-label={label} aria-labelledby={labelledBy} className="block text-rot">
      <thead className="block">
        <tr role="row" className={ROW}>
          <th role="columnheader" scope="col" className={`${CELL} ${CORNER}`}><span className="sr-only">{COMPARED}</span></th>
          {names.map((name) => <th key={name} role="columnheader" scope="col" className={CELL}>{name}</th>)}
        </tr>
      </thead>
      <tbody className="block">
        {rows.map(({ label: subject, values }) => (
          <tr key={subject} role="row" className={ROW}>
            <th role="rowheader" scope="row" className={`${CELL} col-span-2 font-normal @min-[30rem]:col-span-1`}>{subject}</th>
            {/* A regra toma a célula por `gridcell`, que é de tabela editável; esta é só de ler. */}
            {/* eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role */}
            {values.map((value, i) => <td key={names[i]} role="cell" className={`${CELL} font-bold`}>{value}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
