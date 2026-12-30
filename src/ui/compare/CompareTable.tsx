import { placeHash } from '../../domain/rules/addresses.ts';
import type { CityComparison, CompareRow } from '../../domain/rules/compare/comparison.ts';
import { CITY_PAGE, COMPARED, SEE_CITY } from '../../domain/rules/compare/texts.ts';
import { PageLink } from '../components/PageLink.tsx';
import { COLUMN_TINTS, COLUMNS } from './columns.ts';

interface Props {
  readonly names: CityComparison['names'];
  readonly rows: readonly CompareRow[];
  /** O nome da tabela: um texto ou o `id` do título dela. */
  readonly label?: string;
  readonly labelledBy?: string;
  /** Os códigos das duas cidades: com eles, a última linha é o botão de cada uma. */
  readonly codes?: readonly [string, string] | undefined;
}

const LINE = '@min-[30rem]:border-b @min-[30rem]:border-line';
/** A última linha de uma tabela sem botões: fecha as duas colunas. */
const LAST_ROW = `${COLUMNS} [&>td]:rounded-b-[0.7rem]`;
const CELL = 'border-0 whitespace-normal';
/** A coluna de uma cidade: nome, números e botão no mesmo eixo. */
const CITY = `${CELL} grid place-items-center px-2 py-3 text-center text-balance font-bold`;
/** O assunto fica fora da cor das cidades: na caixa estreita, numa faixa em cima dos dois números. */
const SUBJECT =
  `${CELL} col-span-2 px-0 pt-4 pb-1.5 text-center text-balance font-normal ` +
  '@min-[30rem]:col-span-1 @min-[30rem]:self-center @min-[30rem]:py-3 @min-[30rem]:pe-3 @min-[30rem]:text-start';
/** O canto não tem texto à vista; na caixa estreita ele sai da grade, para não empurrar as cidades. */
const CORNER = `${CELL} p-0 absolute @min-[30rem]:static`;

/**
 * As duas cidades em colunas, cada uma com o fundo dela. A grade troca o `display` da tabela; os papéis escritos mantêm a
 * tabela para o leitor de tela.
 */
export function CompareTable({ names, rows, label, labelledBy, codes }: Props) {
  return (
    <table role="table" aria-label={label} aria-labelledby={labelledBy} className="block text-rot">
      <thead className="block">
        <tr role="row" className={`${COLUMNS} ${LINE}`}>
          <th role="columnheader" scope="col" className={CORNER}><span className="sr-only">{COMPARED}</span></th>
          {names.map((name, i) => (
            <th key={name} role="columnheader" scope="col" className={`${CITY} ${COLUMN_TINTS[i] ?? ''} rounded-t-[0.7rem]`}>{name}</th>
          ))}
        </tr>
      </thead>
      <tbody className="block">
        {rows.map(({ label: subject, values }, at) => (
          <tr key={subject} role="row" className={codes === undefined && at === rows.length - 1 ? LAST_ROW : `${COLUMNS} ${LINE}`}>
            <th role="rowheader" scope="row" className={SUBJECT}>{subject}</th>
            {values.map((value, i) => (
              // A regra toma a célula por `gridcell`, que é de tabela editável; esta é só de ler.
              // eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role
              <td key={names[i]} role="cell" className={`${CITY} ${COLUMN_TINTS[i] ?? ''}`}>{value}</td>
            ))}
          </tr>
        ))}
      </tbody>
      {codes && (
        <tfoot className="block">
          <tr role="row" className={COLUMNS}>
            <th role="rowheader" scope="row" className={CORNER}><span className="sr-only">{CITY_PAGE}</span></th>
            {names.map((name, i) => (
              // eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role
              <td key={name} role="cell" className={`${CELL} ${COLUMN_TINTS[i] ?? ''} rounded-b-[0.7rem] p-1.5 @min-[30rem]:p-3`}>
                <PageLink href={placeHash(codes[i] ?? '')} column about={name}>{SEE_CITY}</PageLink>
              </td>
            ))}
          </tr>
        </tfoot>
      )}
    </table>
  );
}
