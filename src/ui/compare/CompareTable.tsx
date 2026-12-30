import { placeHash } from '../../domain/rules/addresses.ts';
import type { CityComparison } from '../../domain/rules/compare/comparison.ts';
import { CAUSES_TITLE, CITY_PAGE, COMPARED, SEE_CITY, SIDE_BY_SIDE } from '../../domain/rules/compare/texts.ts';
import { PageLink } from '../components/PageLink.tsx';
import { PartTitleRow } from './PartTitleRow.tsx';
import { SubjectRow } from './SubjectRow.tsx';
import { CELL, CITY, COLUMN_TINTS, COLUMNS, CORNER } from './tableStyles.ts';

interface Props {
  readonly comparison: Pick<CityComparison, 'names' | 'rows' | 'causes'>;
  /** Os códigos das duas cidades, na ordem da comparação. */
  readonly codes: readonly [string, string];
}

/**
 * As duas cidades em colunas, cada uma com o fundo dela. Os nomes aparecem uma vez e, ao rolar, ficam presos embaixo do
 * cabeçalho do site. A grade troca o `display` da tabela; os papéis escritos mantêm a tabela para o leitor de tela.
 */
export function CompareTable({ comparison: { names, rows, causes }, codes }: Props) {
  return (
    <table role="table" aria-label={SIDE_BY_SIDE} className="block text-rot">
      <thead className="sticky top-(--bar-height) z-[1] block border-b-2 border-data bg-white">
        <tr role="row" className={COLUMNS}>
          <th role="columnheader" scope="col" className={CORNER}><span className="sr-only">{COMPARED}</span></th>
          {names.map((name, i) => (
            <th key={name} role="columnheader" scope="col" className={`${CITY} ${COLUMN_TINTS[i] ?? ''} rounded-t-[0.7rem]`}>{name}</th>
          ))}
        </tr>
      </thead>
      <tbody className="block">{rows.map((row) => <SubjectRow key={row.label} {...row} />)}</tbody>
      {causes.length > 0 && (
        <tbody className="block">
          <PartTitleRow title={CAUSES_TITLE} />
          {causes.map((row) => <SubjectRow key={row.label} {...row} />)}
        </tbody>
      )}
      {/* Quem volta pelo teclado para um botão não o encontra atrás dos nomes presos. */}
      <tfoot className="block [&_a]:scroll-mt-28">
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
    </table>
  );
}
