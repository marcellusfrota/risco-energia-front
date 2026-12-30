// Dados SINTÉTICOS para testar o código. Não são números reais de São Paulo; os códigos do IBGE são
// os de verdade, para casar com a malha do mapa.
import type { Meta } from '../domain/models/meta.ts';
import type { Municipality, MunicipalitySummary, StateCities } from '../domain/models/municipality.ts';
import type { StateOverview } from '../domain/models/state.ts';
import type { StateSummary } from '../domain/models/states.ts';
import type { CityWithoutSheet } from '../domain/models/withoutSheet.ts';
import { daytimeProfile } from './fixtures-hours.ts';
import { halvingCurve } from './fixtures-restoration.ts';
import { forecast, meta } from './fixtures.ts';

export const states: StateSummary[] = [
  { code: 'ce', abbreviation: 'CE', name: 'Ceará', municipalityCount: 3, dataUntil: '2026-09-30' },
  { code: 'sp', abbreviation: 'SP', name: 'São Paulo', municipalityCount: 2, dataUntil: '2026-10-31' },
];

export const spMeta: Meta = {
  ...meta,
  forecast: { ...forecast, dataUntil: '2026-10-31', dataUntilLabel: '31 de outubro de 2026' },
  sheet: {
    start: '2026-01-01', endExclusive: '2026-11-01', label: 'janeiro a outubro de 2026', withheldLabel: null,
    months: 9, excludedMonths: ['2026-09-01'], excludedLabel: 'setembro de 2026', minimumMinutes: null,
  },
  monthProfile: { years: 8, label: '2018 a 2025' },
  coverage: { municipalities: 2, circuits: 3, customers: 5000, minCustomersPerCircuit: 50 },
  season: null,
  state: { code: 'sp', abbreviation: 'SP', name: 'São Paulo' },
  distributors: [
    { code: 'enel_sp', name: 'Enel SP', notes: { week: [], month: [] } },
    { code: 'cpfl_paulista', name: 'CPFL Paulista', notes: { week: [{ criterion: 'roc_auc', value: 0.69, limit: 0.7 }], month: [] } },
    {
      code: 'edp_sp',
      name: 'EDP SP',
      notes: { week: [{ criterion: 'ece', value: 0.041, limit: 0.03 }], month: [{ criterion: 'ece', value: 0.056, limit: 0.05 }] },
    },
    { code: 'elektro', name: 'Neoenergia Elektro', notes: { week: [], month: [] } },
  ],
};

const months = [0.1, 0.09, 0.08, 0.04, 0.04, 0.03, 0.05, 0.05, 0.06, 0.16, 0.15, 0.15];
const highlights = { peakMonth: 10, rainySeasonShare: null, mainCause: 0 };

export const saoPaulo: Municipality = {
  kind: 'municipality',
  code: '3550308',
  name: 'São Paulo',
  circuitCount: 2,
  customers: 4000,
  hours: 6.2,
  interruptions: 3.1,
  position: 2,
  chances: { week: 0.45, month: 0.85 },
  monthShares: months,
  causeShares: [0.6, 0.3, 0.05, 0.05],
  season: null,
  highlights,
  duration: { records: 6000, bandShares: [0.608, 0.303, 0.069, 0.02], coversNinetyPercentMinutes: 225, worstDayShare: 0.03 },
  restoration: halvingCurve,
  circuits: [
    { code: 'SP01', hidden: false, customers: 2500, hours: 7, interruptions: 3.5, relevantDays: 20, chances: { week: 0.5, month: 0.9 } },
    { code: 'SP02', hidden: false, customers: 1500, hours: 5, interruptions: 2.4, relevantDays: 9, chances: { week: 0.35, month: 0.75 } },
  ],
  state: 'sp',
  distributors: [{ code: 'enel_sp', name: 'Enel SP' }],
  yearComparison: { year: 2026, label: 'janeiro a outubro', monthsOut: [9], hours: 6.2, previousHours: 9.1 },
  monthlyHours: null,
};

export const cacapava: Municipality = {
  ...saoPaulo,
  code: '3508504',
  name: 'Caçapava',
  circuitCount: 1,
  customers: 1000,
  hours: 9.5,
  interruptions: 4.2,
  position: 1,
  chances: { week: 0.3, month: 0.7 },
  circuits: [{ code: 'CP01', hidden: false, customers: 1000, hours: 9.5, interruptions: 4.2, relevantDays: 11, chances: { week: 0.3, month: 0.7 } }],
  distributors: [{ code: 'edp_sp', name: 'EDP SP' }],
  yearComparison: null,
};

export const spState: StateOverview = {
  kind: 'state',
  code: 'sp',
  name: 'São Paulo',
  municipalityCount: 2,
  circuitCount: 3,
  customers: 5000,
  hours: 5.4,
  interruptions: 3.1,
  medianMunicipalityHours: 7.9,
  chances: { week: 0.43, month: 0.83 },
  monthShares: months,
  causeShares: [0.62, 0.27, 0.08, 0.03],
  season: null,
  highlights,
  duration: { records: 8000, bandShares: [0.559, 0.34, 0.072, 0.029], coversNinetyPercentMinutes: 242, worstDayShare: 0.02 },
  restoration: halvingCurve,
  fewestHours: [{ code: '3550308', name: 'São Paulo', hours: 6.2 }],
  mostHours: [{ code: '3508504', name: 'Caçapava', hours: 9.5 }],
  hourProfile: daytimeProfile,
};

export const spMunicipalities: MunicipalitySummary[] = [
  { code: '3508504', name: 'Caçapava', customers: 1000, hours: 9.5, position: 1, chances: { week: 0.3, month: 0.7 }, distributors: ['edp_sp'] },
  { code: '3550308', name: 'São Paulo', customers: 4000, hours: 6.2, position: 2, chances: { week: 0.45, month: 0.85 }, distributors: ['enel_sp'] },
];

export const campinas: CityWithoutSheet = {
  code: '3509502', name: 'Campinas', state: 'sp', distributors: ['cpfl_paulista'], reason: 'incomplete_data',
};

/** Como no arquivo real: sem registros e sem nenhuma distribuidora. */
export const holambra: CityWithoutSheet = {
  code: '3519055', name: 'Holambra', state: 'sp', distributors: [], reason: 'no_records',
};

export const spCities: StateCities = { withSheet: spMunicipalities, withoutSheet: [campinas, holambra] };
