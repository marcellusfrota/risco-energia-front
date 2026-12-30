import { createPortal } from 'react-dom';
import type { CityReport } from '../../domain/rules/report/report.ts';
import { PRINT_REPORT } from '../../domain/rules/report/texts.ts';
import { SOLID_BUTTON } from '../components/formStyles.ts';
import { Icon } from '../components/Icon.tsx';
import { ReportSheet } from './ReportSheet.tsx';

/** A folha na tela e a cópia dela que vai para o papel, fora do resto da página (`theme/print.css`). */
export function ReportCard({ report }: { report: CityReport }) {
  return (
    <div className="grid gap-5">
      <button type="button" onClick={() => { window.print(); }} className={`${SOLID_BUTTON} inline-flex items-center gap-2 justify-self-start`}>
        <Icon name="imprimir" className="size-6" />
        {PRINT_REPORT}
      </button>
      <ReportSheet report={report} />
      {createPortal(<div data-print-sheet="report" className="hidden print:block"><ReportSheet report={report} /></div>, document.body)}
    </div>
  );
}
