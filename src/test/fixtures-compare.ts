// Sobral, Fortaleza e São Paulo com as horas e as causas publicadas em dezembro de 2026; as horas de cada mês são SINTÉTICAS
// e somam o total delas. Brasília é toda sintética.
import type { Meta } from '../domain/models/meta.ts';
import type { MonthHours } from '../domain/models/monthlyHours.ts';
import type { Municipality } from '../domain/models/municipality.ts';
import type { CitySide } from '../domain/rules/compare/side.ts';
import { brasilia, dfMeta } from './fixtures-df.ts';
import { ceReportMeta, sobral } from './fixtures-report.ts';
import { cacapava, saoPaulo, spMeta } from './fixtures-sp.ts';
import { fortaleza } from './fixtures.ts';

const YEAR = ['2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'];
/** Os meses da ficha de São Paulo em 2026: janeiro a outubro, sem setembro. */
export const SP_MONTHS = YEAR.slice(2).filter((month) => month !== '2026-09');

export const monthly = (months: readonly string[], hours: readonly number[]): MonthHours[] =>
  months.map((month, i) => ({ month, hours: hours[i] ?? 0 }));
/** O mesmo número em todos os meses. */
export const evenly = (months: readonly string[], total: number) => monthly(months, months.map(() => total / months.length));

const circuitsOf = (rows: readonly (readonly [customers: number, hours: number])[]): Municipality['circuits'] =>
  rows.map(([customers, hours], i) => ({
    code: `C${i}`, hidden: false, customers, hours, interruptions: 3, relevantDays: 3, chances: { week: null, month: null },
  }));

const ceMeta: Meta = {
  ...ceReportMeta,
  sheet: { ...ceReportMeta.sheet, start: '2025-11-01', endExclusive: '2026-11-01', months: 12, excludedMonths: [], excludedLabel: null },
};

export const sobralSide: CitySide = {
  meta: ceMeta,
  city: {
    ...sobral,
    interruptions: 6.47,
    causeShares: [0.339, 0.5265, 0.089, 0.0455],
    monthlyHours: monthly(YEAR, [0.4, 0.46, 0.8, 1, 1.5, 1.1, 0.9, 0.7, 0.6, 0.5, 0.45, 0.49]),
    circuits: circuitsOf([[10, 4.2], [30, 6], [30, 9], [15, 11], [15, 13.7]]),
  },
};

export const fortalezaSide: CitySide = {
  meta: ceMeta,
  city: {
    ...fortaleza,
    hours: 4.9,
    interruptions: 3.6,
    causeShares: [0.3117, 0.4991, 0.1467, 0.0425],
    duration: { records: 9000, bandShares: [0.6, 0.33, 0.05, 0.02], coversNinetyPercentMinutes: 224, worstDayShare: 0.05 },
    monthlyHours: monthly(YEAR, [0.4, 0.3, 0.5, 0.6, 0.7, 0.5, 0.4, 0.3, 0.3, 0.3, 0.17, 0.43]),
    circuits: circuitsOf([[5, 1], [10, 2.2], [40, 4], [30, 6], [10, 7.8], [5, 12]]),
  },
};

const spCauses = { ...spMeta, causes: ceMeta.causes };
export const saoPauloSide: CitySide = { meta: spCauses, city: { ...saoPaulo, hours: 5, monthlyHours: evenly(SP_MONTHS, 5.022) } };
export const cacapavaSide: CitySide = { meta: spCauses, city: { ...cacapava, monthlyHours: evenly(SP_MONTHS, 9.5) } };
export const brasiliaSide: CitySide = { meta: { ...dfMeta, causes: ceMeta.causes }, city: { ...brasilia, monthlyHours: evenly(YEAR, 5.8) } };

/** A mesma cidade com outros dados. */
export const withCity = (side: CitySide, change: Partial<Municipality>): CitySide => ({ ...side, city: { ...side.city, ...change } });
