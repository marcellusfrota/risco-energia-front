import { COLUMN_TINTS, ROW, SUBJECT } from './tableStyles.ts';

/** O título de uma parte da tabela. Na caixa larga, a cor das duas cidades continua ao lado dele. */
export function PartTitleRow({ title }: { readonly title: string }) {
  return (
    <tr role="row" className={ROW}>
      <th role="rowheader" scope="rowgroup" className={`${SUBJECT} pt-7 @min-[30rem]:pt-8`}>
        <h3 className="font-title text-[1.25rem] leading-[1.2] font-semibold">{title}</h3>
      </th>
      {COLUMN_TINTS.map((tint) => <td key={tint} aria-hidden="true" className={`hidden border-0 p-0 @min-[30rem]:block ${tint}`} />)}
    </tr>
  );
}
