import { Fragment, useMemo, useState } from 'react';
import type { ApplianceList } from '../../domain/models/appliance.ts';
import { solarReport } from '../../domain/rules/solar/report.ts';
import { printSheet } from '../../domain/rules/solar/sheet.ts';
import { useToday } from '../hooks/useToday.ts';
import { ApplianceSection } from './ApplianceSection.tsx';
import { CityStep } from './CityStep.tsx';
import { Method } from './Method.tsx';
import { Results } from './Results.tsx';
import { useAnnounceSummary } from './useAnnounceSummary.ts';
import { useSolarCity } from './useSolarCity.ts';
import { useSolarDraft } from './useSolarDraft.ts';

/** A calculadora inteira numa tela só: a cidade, os aparelhos e o resultado, que muda enquanto a pessoa mexe. */
export function SolarCalculator({ appliances: { types, sources } }: { appliances: ApplianceList }) {
  const { draft, items, dispatch } = useSolarDraft(types);
  const city = useSolarCity(draft.city, draft.distributor);
  const place = city.status === 'ready' ? city.data : null;
  const today = useToday();
  const report = useMemo(() => solarReport({ draft, items, place }, today), [draft, items, place, today]);
  const sheet = useMemo(() => printSheet({ draft, items, place, report }, today), [draft, items, place, report, today]);
  // Ao recomeçar, os campos são refeitos: o que estava digitado neles não pode sobrar.
  const [restarts, setRestarts] = useState(0);
  useAnnounceSummary(report.summary);

  return (
    <>
      <CityStep
        load={city}
        onCity={(code) => { dispatch({ type: 'city', code }); }}
        onDistributor={(code) => { dispatch({ type: 'distributor', code }); }}
      />
      <Fragment key={restarts}>
        <ApplianceSection
          types={types}
          items={items}
          summary={report.summary}
          restarted={restarts > 0}
          dispatch={dispatch}
          onRestart={() => {
            dispatch({ type: 'restart' });
            setRestarts((count) => count + 1);
          }}
        />
        <Results draft={draft} city={city} report={report} sheet={sheet} dispatch={dispatch} />
      </Fragment>
      <Method sources={sources} />
    </>
  );
}
