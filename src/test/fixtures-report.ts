// Sobral (CE) como na publicação de dezembro de 2026, para conferir a folha linha por linha. Só os campos que a folha lê.
import type { Meta } from '../domain/models/meta.ts';
import type { Municipality } from '../domain/models/municipality.ts';
import type { StateOverview } from '../domain/models/state.ts';
import { fortaleza, meta, state } from './fixtures.ts';

const NO_CHANCES = { week: null, month: null } as const;
const circuit = (code: string, customers: number, hours: number) => ({
  code, hidden: false, customers, hours, interruptions: 5, relevantDays: 3, chances: NO_CHANCES,
});

export const sobral: Municipality = {
  ...fortaleza,
  code: '2312908',
  name: 'Sobral',
  circuitCount: 6,
  customers: 91_187,
  hours: 8.9,
  position: 154,
  monthShares: [0.1, 0.12, 0.18, 0.12, 0.08, 0.06, 0.05, 0.05, 0.05, 0.06, 0.06, 0.07],
  causeShares: [0.34, 0.53, 0.09, 0.05],
  highlights: { peakMonth: 3, rainySeasonShare: 0.5, mainCause: 1 },
  duration: { records: 3000, bandShares: [0.6, 0.33, 0.05, 0.02], coversNinetyPercentMinutes: 197, worstDayShare: 0.05 },
  circuits: [
    circuit('SBU01S7', 8262, 13.7),
    circuit('SBC01L5', 1218, 45.3),
    circuit('SBC01P9', 999, 80),
    circuit('CRC01C3', 8338, 12.2),
    circuit('SBU01S2', 9000, 9.4),
    { code: 'SBX01', hidden: true, customers: null, hours: null, interruptions: null, relevantDays: null, chances: NO_CHANCES },
  ],
  yearComparison: { year: 2026, label: 'janeiro a outubro', monthsOut: [], hours: 8.6, previousHours: 7 },
};

export const ceReportMeta: Meta = {
  ...meta,
  sheet: { ...meta.sheet, label: 'novembro de 2025 a outubro de 2026' },
  monthProfile: { years: 8, label: '2018 a 2025' },
  causes: [
    { key: 'Meio ambiente', name: 'Natureza', examples: 'raios, vento, árvores e animais', origin: 'da natureza' },
    { key: 'Próprias do sistema', name: 'Problemas na própria rede', examples: 'falha de equipamento', origin: 'de problemas na própria rede' },
    { key: 'Terceiros', name: 'Ações de terceiros', examples: 'batidas de veículos e roubo', origin: 'de ações de terceiros' },
    { key: 'Outras', name: 'Outras causas', examples: 'casos sem classificação', origin: 'de outras causas' },
  ],
  coverage: { ...meta.coverage, municipalities: 168 },
};

export const ceReportState: StateOverview = { ...state, hours: 13.4 };
