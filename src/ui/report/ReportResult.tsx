import { type ReactNode, useEffect, useId, useRef } from 'react';
import { cityOff, type SearchCity } from '../../domain/rules/citySearch.ts';
import { LOADING_REPORT, noReport, reportOf } from '../../domain/rules/report/texts.ts';
import { ERROR } from '../components/formStyles.ts';
import { LoadingNote } from '../components/LoadingNote.tsx';
import { RetryButton } from '../components/RetryButton.tsx';
import { ReportCard } from './ReportCard.tsx';
import { type ReportLoad, useReport } from './useReport.ts';

interface Props {
  readonly city: SearchCity;
  /** A pessoa pediu a folha agora: quando ela chega, recebe o foco. */
  readonly moveFocus: boolean;
}

function contentOf(load: ReportLoad, city: string, reasonId: string): ReactNode {
  switch (load.status) {
    case 'loading':
      return <LoadingNote>{LOADING_REPORT}</LoadingNote>;
    case 'error':
      return (
        <div className="grid justify-items-start gap-3">
          <p role="alert" className={ERROR}>{cityOff(city)}</p>
          <RetryButton onRetry={load.retry} />
        </div>
      );
    case 'none':
      return (
        <div id={reasonId} className="grid gap-2 text-rot">
          <p className="font-bold">{noReport(city)}</p>
          <p>{load.reason}</p>
        </div>
      );
    case 'ready':
      return <ReportCard report={load.report} />;
  }
}

/** A folha de uma cidade. O foco vai para a área toda, com o nome da folha: o botão de imprimir vem logo depois dele. */
export function ReportResult({ city, moveFocus }: Props) {
  const load = useReport(city);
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
      aria-label={load.status === 'ready' ? load.report.title : reportOf(city.name)}
      aria-describedby={load.status === 'none' ? reasonId : undefined}
      aria-busy={load.status === 'loading' || undefined}
      className="min-w-0 scroll-mt-4 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere sm:p-8"
    >
      {contentOf(load, city.name, reasonId)}
    </section>
  );
}
