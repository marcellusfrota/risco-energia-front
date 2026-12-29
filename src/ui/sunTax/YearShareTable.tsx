import { yearShares } from '../../domain/rules/sunTax/table.ts';
import { YEAR_TABLE } from '../../domain/rules/sunTax/texts.ts';

/** A parte do Fio B cobrada em cada ano. */
export function YearShareTable() {
  return (
    <div className="max-w-[24rem] rounded-card border border-line">
      <table>
        <caption>{YEAR_TABLE.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{YEAR_TABLE.year}</th>
            <th scope="col">{YEAR_TABLE.share}</th>
          </tr>
        </thead>
        <tbody>
          {yearShares().map(({ year, share }) => (
            <tr key={year}>
              {/* Com a letra a 200%, "2029 em diante" quebra em vez de alargar a página. */}
              <th scope="row" className="whitespace-normal">{year}</th>
              <td className="whitespace-normal">{share}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
