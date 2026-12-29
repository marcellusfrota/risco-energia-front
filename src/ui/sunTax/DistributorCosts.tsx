import { sunTaxTable } from '../../domain/rules/sunTax/table.ts';
import { noRuleYet, PRICES_UNAVAILABLE } from '../../domain/rules/sunTax/texts.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import { useToday } from '../hooks/useToday.ts';
import { SunTaxTable } from './SunTaxTable.tsx';
import { usePricedDistributors } from './usePricedDistributors.ts';

/** Quanto a energia que vai e volta custa em cada distribuidora; é a única parte do artigo que depende da API. */
export function DistributorCosts() {
  const load = usePricedDistributors();
  const online = useOnline();
  const today = useToday();

  if (load.status !== 'ready' && !online) return <Note>{PRICES_UNAVAILABLE.offline}</Note>;
  if (load.status === 'loading') return <div aria-busy="true"><Note>{PRICES_UNAVAILABLE.loading}</Note></div>;
  if (load.status === 'error') {
    return (
      <div className="grid justify-items-start gap-3">
        <Note>{PRICES_UNAVAILABLE.off}</Note>
        <RetryButton onRetry={load.retry} />
      </div>
    );
  }
  const table = sunTaxTable(load.data, today);
  if (table === null) return <Note>{noRuleYet(Number(today.slice(0, 4)))}</Note>;
  if (table.rows.length === 0) return <Note>{PRICES_UNAVAILABLE.off}</Note>;
  return (
    <div className="grid min-w-0 gap-3">
      <SunTaxTable table={table} />
      {table.notes.map((note) => <Note key={note}>{note}</Note>)}
    </div>
  );
}
