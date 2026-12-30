// Dados SINTÉTICOS para testar o código. Não são números reais do Ceará.
import type { ForecastCalendar, Meta } from '../domain/models/meta.ts';
import type { Municipality, MunicipalitySummary, StateCities } from '../domain/models/municipality.ts';
import type { CityWithoutSheet } from '../domain/models/withoutSheet.ts';
import type { SeasonEntry, SeasonOutlook } from '../domain/models/season.ts';
import type { Showcase } from '../domain/models/showcase.ts';
import type { StateOverview } from '../domain/models/state.ts';
import { daytimeProfile } from './fixtures-hours.ts';
import { halvingCurve } from './fixtures-restoration.ts';

export const forecast: ForecastCalendar = {
  today: '2026-12-05',
  todayLabel: '5 de dezembro de 2026',
  weekStart: '2026-12-07',
  weekLabel: '7 a 13 de dezembro de 2026',
  monthStart: '2027-01-01',
  monthLabel: 'janeiro de 2027',
  dataUntil: '2026-09-30',
  dataUntilLabel: '30 de setembro de 2026',
  fitUntilLabel: '30 de setembro de 2026',
  finalTest: {
    label: 'julho a setembro de 2026',
    week: { predicted: 0.36, observed: 0.38 },
    month: { predicted: 0.69, observed: 0.73 },
  },
};

const mechanisms = (rays: number, wind: number, equipment: number) => ({
  raios: rays,
  'vento e árvores': wind,
  'equipamento e sobrecarga': equipment,
});

export const seasonOutlook: SeasonOutlook = {
  year: 2027,
  referenceYears: [2019, 2026],
  useClimate: true,
  elNinoSeasons: 9,
  firstElNinoYear: 1983,
  referenceRainRange: [-0.18, 0.18],
  scenarios: [
    { id: 'tipico', name: 'El Niño típico', rain: -0.25, temperature: 0.4, extrapolation: false, mechanisms: mechanisms(-0.2, -0.15, 0.1) },
    { id: 'seco', name: 'El Niño mais seco', rain: -0.4, temperature: 0.6, extrapolation: true, mechanisms: mechanisms(-0.3, -0.25, 0.15) },
    { id: 'chuvoso', name: 'El Niño mais chuvoso', rain: 0.05, temperature: 0.2, extrapolation: false, mechanisms: mechanisms(0.02, 0.004, 0.05) },
    { id: 'referencia', name: 'Média de 2019 a 2026', rain: 0, temperature: 0, extrapolation: false, mechanisms: mechanisms(0, 0, 0) },
  ],
};

export const meta: Meta = {
  generatedLabel: '5 de dezembro de 2026, 07:10',
  forecast,
  sheet: {
    start: '2025-10-01', endExclusive: '2026-10-01', label: 'outubro de 2025 a setembro de 2026', withheldLabel: null,
    months: 12, excludedMonths: [], excludedLabel: null, minimumMinutes: null,
  },
  monthProfile: { years: 7, label: '2019 a 2025' },
  causes: [
    { key: 'Meio ambiente', name: 'Natureza', examples: 'chuva, raios, vento e árvores', origin: 'da natureza' },
    { key: 'Próprias do sistema', name: 'Problemas na própria rede', examples: 'falha de equipamento', origin: 'da própria rede' },
    { key: 'Terceiros', name: 'Ações de terceiros', examples: 'batida de carro em poste', origin: 'de ações de terceiros' },
    { key: 'Outras', name: 'Outras causas', examples: 'causas sem grupo', origin: 'de outras causas' },
  ],
  coverage: { municipalities: 3, circuits: 5, customers: 3000, minCustomersPerCircuit: 50 },
  season: seasonOutlook,
  state: { code: 'ce', abbreviation: 'CE', name: 'Ceará' },
  distributors: [{ code: 'enel_ce', name: 'Enel CE', notes: { week: [], month: [] } }],
};

const seasonEntry: SeasonEntry = {
  mean: 7,
  minimum: 4.8,
  maximum: 13.3,
  scenarios: {
    tipico: { central: 5.1, low: 4, high: 6.4 },
    seco: { central: 4.3, low: 3.3, high: 6.2 },
    chuvoso: { central: 7.4, low: 7.2, high: 7.5 },
    referencia: { central: 7, low: 7, high: 7 },
  },
  elNinoRange: [3.3, 7.5],
};

const months = [0.05, 0.12, 0.15, 0.2, 0.1, 0.06, 0.05, 0.05, 0.05, 0.05, 0.06, 0.06];

export const fortaleza: Municipality = {
  kind: 'municipality',
  code: '2304400',
  name: 'Fortaleza',
  circuitCount: 3,
  customers: 1000,
  hours: 20,
  interruptions: 8.4,
  position: 1,
  chances: { week: 0.4, month: 0.7 },
  monthShares: months,
  causeShares: [0.6, 0.2, 0.1, 0.1],
  season: seasonEntry,
  highlights: { peakMonth: 4, rainySeasonShare: 0.57, mainCause: 0 },
  duration: { records: 4000, bandShares: [0.68, 0.229, 0.061, 0.03], coversNinetyPercentMinutes: 222, worstDayShare: 0.07 },
  restoration: halvingCurve,
  circuits: [
    { code: 'ABC01', hidden: false, customers: 600, hours: 25, interruptions: 9, relevantDays: 12, chances: { week: 0.5, month: 0.8 } },
    { code: 'ABC02', hidden: false, customers: 380, hours: 12, interruptions: 6, relevantDays: 4, chances: { week: 0.2, month: 0.5 } },
    { code: 'ABC03', hidden: true, customers: null, hours: null, interruptions: null, relevantDays: null, chances: { week: null, month: null } },
  ],
  state: 'ce',
  distributors: [{ code: 'enel_ce', name: 'Enel CE' }],
  yearComparison: { year: 2026, label: 'janeiro a setembro', monthsOut: [], hours: 15.2, previousHours: 12.1 },
  monthlyHours: null,
};

export const state: StateOverview = {
  kind: 'state',
  code: 'ce',
  name: 'Ceará',
  municipalityCount: 3,
  circuitCount: 5,
  customers: 3000,
  hours: 14,
  interruptions: 7.2,
  medianMunicipalityHours: 12.3,
  chances: { week: 0.3, month: 0.6 },
  monthShares: months,
  causeShares: [0.5, 0.3, 0.1, 0.1],
  season: seasonEntry,
  highlights: { peakMonth: 4, rainySeasonShare: 0.52, mainCause: 0 },
  duration: { records: 9000, bandShares: [0.527, 0.343, 0.087, 0.043], coversNinetyPercentMinutes: 288, worstDayShare: 0.02 },
  restoration: halvingCurve,
  fewestHours: [{ code: '2300101', name: 'Abaiara', hours: 4.5 }],
  mostHours: [{ code: '2304400', name: 'Fortaleza', hours: 20 }],
  hourProfile: daytimeProfile,
};

export const municipalities: MunicipalitySummary[] = [
  { code: '2300101', name: 'Abaiara', customers: 800, hours: 4.5, position: 3, chances: { week: 0.1, month: 0.3 }, distributors: ['enel_ce'] },
  { code: '2304400', name: 'Fortaleza', customers: 1000, hours: 20, position: 1, chances: { week: 0.4, month: 0.7 }, distributors: ['enel_ce'] },
  { code: '2306306', name: 'Itapajé', customers: 1200, hours: 12.3, position: 2, chances: { week: 0.2, month: 0.5 }, distributors: ['enel_ce'] },
];

export const aratuba: CityWithoutSheet = {
  code: '2301406', name: 'Aratuba', state: 'ce', distributors: ['enel_ce'], reason: 'served_by_neighbors',
};

export const ceCities: StateCities = { withSheet: municipalities, withoutSheet: [aratuba] };

export const showcase: Showcase = {
  products: [
    { title: 'Nobreak 600 VA', store: 'Loja A', url: 'https://loja.example/nobreak', photoUrl: 'https://api.example/v1/showcase/photos/a.webp', category: 'energia-de-reserva' },
    { title: 'Painel solar 550 W', store: 'Loja B', url: 'https://loja.example/painel', photoUrl: 'https://api.example/v1/showcase/photos/b.webp', category: 'energia-solar' },
    { title: 'Estação de energia portátil', store: 'Loja A', url: 'https://loja.example/estacao', photoUrl: 'https://api.example/v1/showcase/photos/c.webp', category: 'energia-de-reserva' },
  ],
  categories: [
    { slug: 'energia-de-reserva', label: 'Energia de reserva' },
    { slug: 'energia-solar', label: 'Energia solar' },
  ],
  advertiserFormUrl: 'https://forms.example/anunciar',
};
