import { type ReactNode, useEffect, useId, useRef } from 'react';
import { cityOff } from '../../domain/rules/citySearch.ts';
import type { CityPair } from '../../domain/rules/compare/choice.ts';
import { compareOf, LOADING_COMPARISON } from '../../domain/rules/compare/texts.ts';
import { ERROR } from '../components/formStyles.ts';
import { LoadingNote } from '../components/LoadingNote.tsx';
import { RetryButton } from '../components/RetryButton.tsx';
import { CompareCard } from './CompareCard.tsx';
import { type ComparisonLoad, useComparison } from './useComparison.ts';

interface Props {
  readonly pair: CityPair;
  /** A pessoa pediu a comparação agora: quando ela chega, recebe o foco. */
  readonly moveFocus: boolean;
}

function contentOf(load: ComparisonLoad, { first, second }: CityPair, reasonId: string): ReactNode {
  switch (load.status) {
    case 'loading':
      return <LoadingNote>{LOADING_COMPARISON}</LoadingNote>;
    case 'error':
      return (
        <div className="grid justify-items-start gap-3">
          <p role="alert" className={ERROR}>{cityOff(load.cities)}</p>
          <RetryButton onRetry={load.retry} />
        </div>
      );
    case 'none':
      return (
        <div id={reasonId} className="grid gap-2 text-rot">
          <p className="font-bold">{load.title}</p>
          <p>{load.reason}</p>
        </div>
      );
    case 'ready':
      return <CompareCard comparison={load.comparison} codes={[first.code, second.code]} />;
  }
}

/** O resultado das duas cidades. O foco vai para a área toda, com o veredito como nome. */
export function CompareResult({ pair, moveFocus }: Props) {
  const load = useComparison(pair.first, pair.second);
  const ref = useRef<HTMLElement>(null);
  const reasonId = useId();
  const settled = load.status === 'ready' || load.status === 'none';
  useEffect(() => {
    if (settled && moveFocus) ref.current?.focus();
  }, [settled, moveFocus]);
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label={load.status === 'ready' ? load.comparison.title : compareOf(pair.first.name, pair.second.name)}
      aria-describedby={load.status === 'none' ? reasonId : undefined}
      aria-busy={load.status === 'loading' || undefined}
      className="min-w-0 scroll-mt-4 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere sm:p-8"
    >
      {contentOf(load, pair, reasonId)}
    </section>
  );
}
