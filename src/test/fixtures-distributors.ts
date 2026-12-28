// Dados SINTÉTICOS das distribuidoras, inventados para testar o código; nunca servem de evidência.
// Os códigos das cidades de SP também são inventados.
import type { DistributorList } from '../domain/models/distributorList.ts';
import type { DistributorPage } from '../domain/models/distributorPage.ts';
import type { ExclusionShares, RecentComparison, YearPoint } from '../domain/models/distributorSeries.ts';
import type { StateSummary } from '../domain/models/states.ts';

/** Os estados como a lista de `/v1/states` os traz, para as telas da distribuidora. */
export const ceSummary: StateSummary = { code: 'ce', abbreviation: 'CE', name: 'Ceará', municipalityCount: 3, dataUntil: '2026-09-30' };
export const spSummary: StateSummary = { code: 'sp', abbreviation: 'SP', name: 'São Paulo', municipalityCount: 2, dataUntil: '2026-10-31' };

export const ceDistributors: DistributorList = {
  dataUntil: '2026-09-30',
  items: [
    { code: 'enel_ce', name: 'Enel CE', customers: 4_000_000, circuits: 700, municipalitiesWithSheet: 168, municipalitiesWithoutSheet: 16 },
  ],
};

export const spDistributors: DistributorList = {
  dataUntil: '2026-10-31',
  items: [
    { code: 'cpfl_piratininga', name: 'CPFL Piratininga', customers: 2_000_000, circuits: 500, municipalitiesWithSheet: 3, municipalitiesWithoutSheet: 1 },
    { code: 'enel_sp', name: 'Enel SP', customers: 9_000_000, circuits: 1800, municipalitiesWithSheet: 20, municipalitiesWithoutSheet: 4 },
  ],
};

const exclusions: ExclusionShares = { notExcluded: 0.8, criticalDay: 0.1, emergency: 0.05, externalOrigin: 0.03, other: 0.02 };

const YEAR_HOURS = [3.1, 2.9, 2.7, 3.4, 2.8, 2.5, 3.0, 2.4];

function years(missing: Readonly<Record<number, readonly string[]>>): YearPoint[] {
  return YEAR_HOURS.map((hours, i) => ({
    year: 2018 + i,
    hours,
    interruptions: 1.5,
    missingMonths: missing[2018 + i] ?? [],
    worstDaysShare: 0.2,
    exclusions,
  }));
}

/** 24 parcelas que somam 1, com o pico às 17h. */
const startHourShares = Array.from({ length: 24 }, (_, hour) => (hour === 17 ? 0.1 : 0.9 / 23));

const worstDays = {
  share: 0.2334,
  days: Array.from({ length: 10 }, (_, i) => ({ day: `2026-01-${String(10 + i)}`, share: 0.04 - i * 0.002 })),
};

const weekCriteria = [
  { criterion: 'brier_skill', value: 0.12, limit: 0, within: true },
  { criterion: 'ic_brier', value: -0.004, limit: 0, within: true },
  { criterion: 'ece', value: 0.02, limit: 0.03, within: true },
  { criterion: 'roc_auc', value: 0.78, limit: 0.7, within: true },
];

export const piratiningaRecent: RecentComparison = {
  year: 2026,
  label: 'janeiro a outubro',
  monthsOut: [9],
  current: { hours: 2.6, interruptions: 1.4, exclusions },
  previousYear: 2025,
  previous: { hours: 2.3, interruptions: 1.2, exclusions },
};

export const piratiningaPage: DistributorPage = {
  code: 'cpfl_piratininga',
  name: 'CPFL Piratininga',
  state: 'sp',
  header: { circuits: 500, customers: 2_000_000, municipalitiesWithSheet: 3, municipalitiesWithoutSheet: 1, dividedMunicipalities: 1 },
  series: {
    years: years({ 2022: ['2022-06-01'], 2024: ['2024-10-01'] }),
    recent: piratiningaRecent,
  },
  character: {
    periodLabel: 'janeiro a outubro de 2026',
    duration: { medianMinutes: 38, shareOver4h: 0.05, shareOver24h: 0.003 },
    worstDays,
    plannedShare: 0.25,
    startHourShares,
  },
  cities: {
    meanHours: 2.4,
    withSheet: [
      { code: '3599901', name: 'Amparo', divided: false, hidden: false, hours: 2.4, ratio: 1.0, band: 'near' },
      { code: '3599902', name: 'Águas de Lindóia', divided: true, hidden: false, hours: 3.4, ratio: 1.4, band: 'above' },
      { code: '3599903', name: 'Boituva', divided: false, hidden: true, hours: null, ratio: null, band: null },
    ],
    withoutSheet: [
      { code: '3599904', name: 'Indaiatuba', state: 'sp', distributors: ['cpfl_piratininga'], reason: 'incomplete_data' },
    ],
  },
  dataQuality: {
    dataUntil: '2026-10-31',
    snapshot: '2026-12-14',
    lastPublishedMonth: '2026-10',
    delayDays: 44,
    missingMonths: ['2022-06-01', '2024-10-01', '2026-09-01'],
    byYear: [
      { year: 2024, read: 900, nearDuplicates: 90, withoutSingleCircuit: 30, shortSegments: null, kept: 780, causesWithoutGroup: null, repeatedCodes: null },
      { year: 2025, read: 950, nearDuplicates: 100, withoutSingleCircuit: 35, shortSegments: null, kept: 815, causesWithoutGroup: 2, repeatedCodes: 0 },
      { year: 2026, read: 1000, nearDuplicates: 140, withoutSingleCircuit: 40, shortSegments: null, kept: 820, causesWithoutGroup: 0, repeatedCodes: 0 },
    ],
    municipalityAccuracy: { year: 2026, hits: 92, total: 100 },
  },
  model: {
    week: weekCriteria,
    month: [
      { criterion: 'brier_skill', value: 0.08, limit: 0, within: true },
      { criterion: 'ece', value: 0.059, limit: 0.05, within: false },
      { criterion: 'roc_auc', value: 0.75, limit: 0.7, within: true },
    ],
  },
};

export const enelCePage: DistributorPage = {
  ...piratiningaPage,
  code: 'enel_ce',
  name: 'Enel CE',
  state: 'ce',
  header: { circuits: 700, customers: 4_000_000, municipalitiesWithSheet: 168, municipalitiesWithoutSheet: 16, dividedMunicipalities: 0 },
  series: {
    years: years({ 2022: ['2022-09-01'] }),
    recent: { ...piratiningaRecent, label: 'janeiro a setembro', monthsOut: [] },
  },
  character: { ...piratiningaPage.character, periodLabel: 'outubro de 2025 a setembro de 2026' },
  cities: {
    meanHours: 13.5,
    withSheet: [
      { code: '2304400', name: 'Fortaleza', divided: false, hidden: false, hours: 12, ratio: 0.89, band: 'near' },
      { code: '2312908', name: 'Sobral', divided: false, hidden: false, hours: 9, ratio: 0.67, band: 'below' },
    ],
    withoutSheet: [{ code: '2301406', name: 'Aratuba', state: 'ce', distributors: ['enel_ce'], reason: 'served_by_neighbors' }],
  },
  dataQuality: { ...piratiningaPage.dataQuality, dataUntil: '2026-09-30', delayDays: 43, missingMonths: ['2022-09-01'] },
};

/** Todos os campos opcionais nulos e as listas vazias: cada tela precisa dizer que falta o dado. */
export const nullPage: DistributorPage = {
  code: 'enel_ce',
  name: 'Enel CE',
  state: 'ce',
  header: { circuits: 0, customers: 0, municipalitiesWithSheet: 0, municipalitiesWithoutSheet: 0, dividedMunicipalities: 0 },
  series: { years: [], recent: null },
  character: { periodLabel: 'outubro de 2025 a setembro de 2026', duration: null, worstDays: null, plannedShare: null, startHourShares: null },
  cities: { meanHours: null, withSheet: [], withoutSheet: [] },
  dataQuality: {
    dataUntil: '2026-09-30', snapshot: null, lastPublishedMonth: null, delayDays: null, missingMonths: [], byYear: [], municipalityAccuracy: null,
  },
  model: { week: [], month: [] },
};
