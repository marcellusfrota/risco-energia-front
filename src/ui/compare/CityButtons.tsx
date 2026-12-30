import { placeHash } from '../../domain/rules/addresses.ts';
import type { CityComparison } from '../../domain/rules/compare/comparison.ts';
import { SEE_CITY } from '../../domain/rules/compare/texts.ts';
import { PageLink } from '../components/PageLink.tsx';
import { COLUMNS } from './columns.ts';

interface Props {
  readonly names: CityComparison['names'];
  /** Os códigos das duas cidades, na ordem da comparação. */
  readonly codes: readonly [string, string];
}

/** A última linha: o botão de cada cidade, na coluna dela. */
export function CityButtons({ names, codes }: Props) {
  return (
    <div className={COLUMNS}>
      {names.map((name, i) => (
        <div key={name} className="grid min-w-0 @min-[30rem]:first:col-start-2">
          <PageLink href={placeHash(codes[i] ?? '')} column about={name}>{SEE_CITY}</PageLink>
        </div>
      ))}
    </div>
  );
}
