import { useDistributorPage } from '../../application/queries/queries.ts';
import type { RecentComparison } from '../../domain/models/distributorSeries.ts';
import type { Municipality } from '../../domain/models/municipality.ts';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { type CityReport, cityReport } from '../../domain/rules/report/report.ts';
import { noReportData } from '../../domain/rules/report/texts.ts';
import { soleCity } from '../../domain/rules/soleCity.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { reasonText } from '../../domain/rules/withoutSheet.ts';
import { useToday } from '../hooks/useToday.ts';
import { usePlaceBase } from '../pages/usePlaceBase.ts';

export type ReportLoad =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly retry: () => void }
  | { readonly status: 'none'; readonly reason: string }
  | { readonly status: 'ready'; readonly report: CityReport };

/** Os dois anos da distribuidora, só para a cidade sem comparação própria. Sem a página dela, a folha sai sem essa parte. */
function useRecent(city: Municipality | null): { readonly waiting: boolean; readonly recent: RecentComparison | null } {
  const main = city?.yearComparison === null ? city.distributors[0] : undefined;
  const page = useDistributorPage(main ? (city?.state ?? null) : null, main?.code ?? null);
  return { waiting: main !== undefined && page.isPending, recent: page.data?.series.recent ?? null };
}

/** A folha de uma cidade da lista, ou por que não há folha. */
export function useReport({ code, name }: SearchCity): ReportLoad {
  const load = usePlaceBase(code);
  const place = load.status === 'ready' && load.data.place.kind === 'municipality' ? load.data.place : null;
  const { waiting, recent } = useRecent(place);
  const today = useToday();
  switch (load.status) {
    case 'loading':
    case 'error':
      return load;
    case 'unknown':
      return { status: 'none', reason: noReportData(name) };
    case 'withoutSheet': {
      const { meta, city } = load.data;
      return { status: 'none', reason: reasonText(city.reason, city.name, statePhrases(meta.state).of, meta.forecast.dataUntil) };
    }
    case 'ready': {
      if (waiting) return { status: 'loading' };
      const { state, meta, cities } = load.data;
      const report = place && cityReport({ city: place, state, meta, alone: soleCity(cities) !== null, recent, today });
      return report ? { status: 'ready', report } : { status: 'none', reason: noReportData(name) };
    }
  }
}
