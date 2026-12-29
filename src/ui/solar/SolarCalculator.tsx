import { useMemo } from 'react';
import type { ApplianceList } from '../../domain/models/appliance.ts';
import { solarReport } from '../../domain/rules/solar/report.ts';
import { printSheet } from '../../domain/rules/solar/sheet.ts';
import { useToday } from '../hooks/useToday.ts';
import { ApplianceSection } from './ApplianceSection.tsx';
import { CityStep } from './CityStep.tsx';
import { EquipmentStep } from './EquipmentStep.tsx';
import { Method } from './Method.tsx';
import { ModeStep } from './ModeStep.tsx';
import { Results } from './Results.tsx';
import { StepButtons } from './StepButtons.tsx';
import { StepCard } from './StepCard.tsx';
import { StepNav } from './StepNav.tsx';
import { SummaryBar } from './SummaryBar.tsx';
import { useAnnounceSummary } from './useAnnounceSummary.ts';
import { useSolarCity } from './useSolarCity.ts';
import { useSolarDraft } from './useSolarDraft.ts';
import { useStep } from './useStep.ts';

/** A calculadora, um passo de cada vez: a cidade, os aparelhos, o tipo de sistema, os equipamentos e o resultado. */
export function SolarCalculator({ appliances: { types, sources } }: { appliances: ApplianceList }) {
  const { draft, items, dispatch } = useSolarDraft(types);
  const city = useSolarCity(draft.city, draft.distributor);
  const place = city.status === 'ready' ? city.data : null;
  const today = useToday();
  const report = useMemo(() => solarReport({ draft, items, place }, today), [draft, items, place, today]);
  const sheet = useMemo(() => printSheet({ draft, items, place, report }, today), [draft, items, place, report, today]);
  const { step, goTo } = useStep();
  useAnnounceSummary(report.summary);
  const showResult = () => { goTo('resultado'); };

  return (
    <>
      <StepNav current={step} onGo={goTo} />
      <StepCard key={step} step={step}>
        {step === 'cidade' && (
          <CityStep
            load={city}
            onCity={(code) => { dispatch({ type: 'city', code }); }}
            onDistributor={(code) => { dispatch({ type: 'distributor', code }); }}
          />
        )}
        {step === 'aparelhos' && (
          <>
            <ApplianceSection types={types} items={items} dispatch={dispatch} />
            <SummaryBar parts={report.summary} onShowResult={showResult} />
          </>
        )}
        {step === 'sistema' && (
          <>
            <ModeStep mode={draft.settings.mode} onChange={(mode) => { dispatch({ type: 'settings', change: { mode } }); }} />
            <SummaryBar parts={report.summary} onShowResult={showResult} />
          </>
        )}
        {step === 'equipamentos' && (
          <>
            <EquipmentStep settings={draft.settings} blankHours={report.blankHours} dispatch={dispatch} />
            <SummaryBar parts={report.summary} />
          </>
        )}
        {step === 'resultado' && <Results draft={draft} city={city} report={report} sheet={sheet} dispatch={dispatch} onGo={goTo} />}
      </StepCard>
      <StepButtons step={step} onGo={goTo} />
      <Method sources={sources} />
    </>
  );
}
