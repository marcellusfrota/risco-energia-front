import { BUSINESS_HASH, placeHash } from '../../domain/rules/addresses.ts';
import { BUSINESS_NAME } from '../../domain/rules/business/texts.ts';
import type { CityComparison } from '../../domain/rules/compare/comparison.ts';
import { CAUSES_TITLE, PLACE_NOTE, seeCity, SIDE_BY_SIDE } from '../../domain/rules/compare/texts.ts';
import { PageLink } from '../components/PageLink.tsx';
import { SheetPart } from '../report/SheetPart.tsx';
import { CompareBars } from './CompareBars.tsx';
import { CompareTable } from './CompareTable.tsx';

interface Props {
  readonly comparison: CityComparison;
  /** Os códigos das duas cidades, na ordem da comparação. */
  readonly codes: readonly [string, string];
}

/** Duas cidades lado a lado: o veredito, as horas, as outras contas e o que a cidade inteira não diz. */
export function CompareCard({ comparison, codes }: Props) {
  const { names, title, note, bars, rows, causes } = comparison;
  return (
    <div className="@container grid gap-6 text-rot">
      <div className="grid gap-2">
        <h2 className="font-title text-[1.75rem] leading-[1.2] font-semibold text-balance">{title}</h2>
        <p className="text-pretty">{note}</p>
      </div>
      <SheetPart title={bars.title}>
        {(id) => (
          <>
            <CompareBars rows={bars.rows} labelledBy={id} />
            {bars.note !== null && <p className="text-note text-ink-2">{bars.note}</p>}
          </>
        )}
      </SheetPart>
      {rows.length > 0 && <CompareTable names={names} rows={rows} label={SIDE_BY_SIDE} />}
      {causes.length > 0 && (
        <SheetPart title={CAUSES_TITLE}>
          {(id) => <CompareTable names={names} rows={causes} labelledBy={id} />}
        </SheetPart>
      )}
      <p className="text-pretty">{PLACE_NOTE}</p>
      <div className="flex flex-wrap items-center gap-3">
        <PageLink href={BUSINESS_HASH} solid>{BUSINESS_NAME}</PageLink>
        {names.map((name, i) => <PageLink key={name} href={placeHash(codes[i] ?? '')}>{seeCity(name)}</PageLink>)}
      </div>
    </div>
  );
}
