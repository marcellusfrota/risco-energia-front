import type { Draft } from '../../domain/rules/solar/draft.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import type { SolarReport } from '../../domain/rules/solar/report.ts';
import type { PrintSheet } from '../../domain/rules/solar/sheet.ts';
import type { StepId } from '../../domain/rules/solar/steps.ts';
import { CITY_UNAVAILABLE, RESULT_EMPTY } from '../../domain/rules/solar/texts.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { BasisCard } from './BasisCard.tsx';
import { BillBlock } from './BillBlock.tsx';
import { BudgetButton } from './BudgetButton.tsx';
import { MissingSystem } from './MissingSystem.tsx';
import { PrintButton } from './PrintButton.tsx';
import { OUTLINE_BUTTON } from './styles.ts';
import { SystemBlock } from './SystemBlock.tsx';
import type { SolarCityLoad } from './useSolarCity.ts';

interface Props {
  readonly draft: Draft;
  readonly city: SolarCityLoad;
  readonly report: SolarReport;
  readonly sheet: PrintSheet;
  readonly dispatch: (action: DraftAction) => void;
  readonly onGo: (step: StepId) => void;
}

/** O gasto de hoje, o tamanho do sistema, de onde saem os números, a folha para imprimir e o orçamento. */
export function Results({ draft, city, report, sheet, dispatch, onGo }: Props) {
  const { result, price, outage } = report;
  const { mode } = draft.settings;
  const chooseCity = () => { onGo('cidade'); };
  if (result === null) {
    return (
      <>
        <Paragraph>{RESULT_EMPTY}</Paragraph>
        <button type="button" onClick={() => { onGo('aparelhos'); }} className={`${OUTLINE_BUTTON} justify-self-start`}>
          Voltar aos aparelhos
        </button>
      </>
    );
  }
  return (
    <>
      <BillBlock
        result={result} priced={price.price !== null} city={city} ownPrice={draft.ownPrice} dispatch={dispatch}
        onChooseCity={chooseCity}
      />
      {city.status === 'loading' && <div aria-busy="true"><Note>Carregando os dados da cidade…</Note></div>}
      {city.status === 'error' && (
        <div className="grid justify-items-start gap-3">
          <Note>{CITY_UNAVAILABLE}</Note>
          <RetryButton onRetry={city.retry} />
        </div>
      )}
      {result.system === null
        ? <MissingSystem city={city} priced={price.price !== null} onChooseCity={chooseCity} />
        : <SystemBlock report={report} mode={mode} />}
      <BasisCard price={price} outage={outage} />
      {/* Enquanto a cidade carrega, a folha sairia sem o preço e sem o sistema. */}
      {city.status !== 'loading' && (
        <div className="flex flex-wrap gap-3">
          <PrintButton sheet={sheet} />
          {result.bill !== null && (
            <BudgetButton
              value={draft.budget} monthlyBill={result.bill.month} mode={mode}
              onChange={(value) => { dispatch({ type: 'budget', value }); }}
            />
          )}
        </div>
      )}
    </>
  );
}
