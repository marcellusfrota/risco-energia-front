import type { Draft } from '../../domain/rules/solar/draft.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import type { SolarReport } from '../../domain/rules/solar/report.ts';
import type { PrintSheet } from '../../domain/rules/solar/sheet.ts';
import { CITY_UNAVAILABLE, RESULT_EMPTY, RESULT_TITLE } from '../../domain/rules/solar/texts.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { BillBlock } from './BillBlock.tsx';
import { BudgetField } from './BudgetField.tsx';
import { PrintButton } from './PrintButton.tsx';
import { SettingsPanel } from './SettingsPanel.tsx';
import { CARD, HEADING } from './styles.ts';
import { RESULT_HEADING } from './SummaryBar.tsx';
import { SystemBlock } from './SystemBlock.tsx';
import type { SolarCityLoad } from './useSolarCity.ts';
import { WarningList } from './WarningList.tsx';

interface Props {
  readonly draft: Draft;
  readonly city: SolarCityLoad;
  readonly report: SolarReport;
  readonly sheet: PrintSheet;
  readonly dispatch: (action: DraftAction) => void;
}

/** O gasto de hoje, o tamanho do sistema, os ajustes e os avisos. */
export function Results({ draft, city, report, sheet, dispatch }: Props) {
  const { result } = report;
  return (
    <section aria-labelledby={RESULT_HEADING} className={CARD}>
      <h2 id={RESULT_HEADING} tabIndex={-1} className={`${HEADING} scroll-mt-6`}>{RESULT_TITLE}</h2>
      {result === null ? (
        <Paragraph>{RESULT_EMPTY}</Paragraph>
      ) : (
        <>
          <BillBlock result={result} price={report.price} city={city} ownPrice={draft.ownPrice} dispatch={dispatch} />
          {city.status === 'loading' && <div aria-busy="true"><Note>Carregando os dados da cidade…</Note></div>}
          {city.status === 'error' && (
            <div className="grid justify-items-start gap-3">
              <Note>{CITY_UNAVAILABLE}</Note>
              <RetryButton onRetry={city.retry} />
            </div>
          )}
          {result.system !== null && <SystemBlock report={report} mode={draft.settings.mode} dispatch={dispatch} />}
          <SettingsPanel settings={draft.settings} dispatch={dispatch} />
          {result.bill !== null && <BudgetField value={draft.budget} monthlyBill={result.bill.month} dispatch={dispatch} />}
          <WarningList warnings={report.warnings} withLinks />
          {/* Enquanto a cidade carrega, a folha sairia sem o preço e sem o sistema. */}
          {city.status !== 'loading' && <PrintButton sheet={sheet} />}
        </>
      )}
    </section>
  );
}
