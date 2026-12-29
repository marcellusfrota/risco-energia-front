import { yearShares } from '../../domain/rules/sunTax/table.ts';
import { YEAR_TABLE } from '../../domain/rules/sunTax/texts.ts';

/** Com a letra em 200%, as células quebram a linha e o recuo não cresce: a tabela não alarga a página. */
const CELL = 'px-[min(1rem,3vw)] whitespace-normal';

/** A parte do Fio B cobrada em cada ano. */
export function YearShareTable() {
  return (
    <div className="max-w-[24rem] rounded-card border border-line">
      <table>
        <caption className="px-[min(1rem,3vw)]">{YEAR_TABLE.caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={CELL}>{YEAR_TABLE.year}</th>
            <th scope="col" className={CELL}>{YEAR_TABLE.share}</th>
          </tr>
        </thead>
        <tbody>
          {yearShares().map(({ year, share }) => (
            <tr key={year}>
              <th scope="row" className={CELL}>{year}</th>
              <td className={CELL}>{share}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
