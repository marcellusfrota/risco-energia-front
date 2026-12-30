import { BUSINESS_HASH } from '../../domain/rules/addresses.ts';
import { BUSINESS_NAME } from '../../domain/rules/business/texts.ts';
import type { CityComparison } from '../../domain/rules/compare/comparison.ts';
import { BARS_TITLE, CAUSES_TITLE, PLACE_NOTE, SIDE_BY_SIDE } from '../../domain/rules/compare/texts.ts';
import { PageLink } from '../components/PageLink.tsx';
import { CompareBars } from './CompareBars.tsx';
import { ComparePart } from './ComparePart.tsx';
import { CompareTable } from './CompareTable.tsx';

interface Props {
  readonly comparison: CityComparison;
  /** Os códigos das duas cidades, na ordem da comparação. */
  readonly codes: readonly [string, string];
}

/** Duas cidades lado a lado: o veredito, as horas, as outras contas e o que a cidade inteira não diz. */
export function CompareCard({ comparison, codes }: Props) {
  const { names, title, note, bars, rows, causes } = comparison;
  // Os botões das cidades fecham a última tabela, seja ela qual for.
  const hasCauses = causes.length > 0;
  return (
    <div className="@container grid gap-8 text-rot">
      <div className="grid gap-2">
        <h2 className="font-title text-[1.75rem] leading-[1.2] font-semibold text-pretty">{title}</h2>
        <p className="text-pretty">{note}</p>
      </div>
      <ComparePart title={BARS_TITLE} lead={bars.note === null ? bars.period : `${bars.period} ${bars.note}`}>
        {(id) => <CompareBars rows={bars.rows} labelledBy={id} />}
      </ComparePart>
      {(rows.length > 0 || !hasCauses) && (
        <CompareTable names={names} rows={rows} label={SIDE_BY_SIDE} codes={hasCauses ? undefined : codes} />
      )}
      {hasCauses && (
        <ComparePart title={CAUSES_TITLE}>
          {(id) => <CompareTable names={names} rows={causes} labelledBy={id} codes={codes} />}
        </ComparePart>
      )}
      <div className="grid gap-4">
        <p className="text-pretty">{PLACE_NOTE}</p>
        <PageLink href={BUSINESS_HASH} solid>{BUSINESS_NAME}</PageLink>
      </div>
    </div>
  );
}
