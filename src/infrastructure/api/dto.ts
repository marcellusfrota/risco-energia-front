/** Respostas da API `/v1`, como chegam (camelCase). Espelho de `presentation/schemas` da API. */
import type { DistributorDto } from './dtoStates.ts';

export interface ChancesDto {
  week: number | null;
  month: number | null;
}

export interface ScenarioRangeDto {
  central: number | null;
  low: number | null;
  high: number | null;
}

export interface SeasonEntryDto {
  mean: number | null;
  minimum: number | null;
  maximum: number | null;
  scenarios: Record<string, ScenarioRangeDto> | null;
  elNinoRange: [number | null, number | null] | null;
}

export interface HighlightsDto {
  peakMonth: number | null;
  rainySeasonShare: number | null;
  mainCause: number | null;
}

export interface OutageDurationDto {
  records: number;
  bandShares: number[];
  coversNinetyPercentMinutes: number;
  worstDayShare: number;
}

export interface DayTableDto {
  weekday: number[];
  saturday: number[];
  sunday: number[];
}

export interface HourProfileDto {
  hours: DayTableDto;
  outages: DayTableDto;
}

export interface RestorationDto {
  stepMinutes: number;
  stillOut: number[];
}

interface PlaceDto {
  circuitCount: number;
  customers: number;
  hours: number | null;
  interruptions: number | null;
  chances: ChancesDto;
  monthShares: number[];
  causeShares: number[];
  season: SeasonEntryDto | null;
  highlights: HighlightsDto;
  /** Chegou em dezembro de 2026; a API anterior não o envia. */
  duration?: OutageDurationDto | null;
  restoration?: RestorationDto | null;
}

export interface CircuitDto {
  code: string;
  hidden: boolean;
  customers: number | null;
  hours: number | null;
  interruptions: number | null;
  relevantDays: number | null;
  chances: ChancesDto;
}

export interface YearComparisonDto {
  year: number;
  label: string;
  monthsOut: number[];
  hours: number;
  previousHours: number;
}

export interface MunicipalityDto extends PlaceDto {
  code: string;
  name: string;
  position: number;
  circuits: CircuitDto[];
  state: string;
  distributors: { code: string; name: string }[];
  /** Chegou em dezembro de 2026; a API anterior não o envia. */
  yearComparison?: YearComparisonDto | null;
  monthlyHours?: { month: string; hours: number }[] | null;
}

export interface RankedMunicipalityDto {
  code: string;
  name: string;
  hours: number | null;
}

export interface StateDto extends PlaceDto {
  municipalityCount: number;
  medianMunicipalityHours: number | null;
  fewestHours: RankedMunicipalityDto[];
  mostHours: RankedMunicipalityDto[];
  /** Chegou em dezembro de 2026; a API anterior não o envia. */
  hourProfile?: HourProfileDto | null;
}

export interface SeasonScenarioDto {
  id: string;
  name: string;
  rain: number | null;
  temperature: number | null;
  extrapolation: boolean;
  mechanisms: { name: string; change: number | null }[];
}

export interface SeasonOutlookDto {
  year: number;
  referenceYears: [number, number];
  useClimate: boolean;
  elNinoSeasons: number;
  firstElNinoYear: number;
  referenceRainRange: [number | null, number | null];
  scenarios: SeasonScenarioDto[];
}

export interface MetaDto {
  generatedLabel: string;
  forecast: {
    today: string;
    todayLabel: string;
    weekStart: string;
    weekLabel: string;
    monthStart: string;
    monthLabel: string;
    dataUntil: string;
    dataUntilLabel: string;
    fitUntilLabel: string;
    finalTest: {
      label: string;
      week: { predicted: number; observed: number };
      month: { predicted: number; observed: number };
    } | null;
  };
  sheet: {
    start: string;
    endExclusive: string;
    label: string;
    withheldLabel: string | null;
    months: number;
    excludedMonths: string[];
    excludedLabel: string | null;
    /** Chegou com o Espírito Santo e o Distrito Federal (2026-12-28); a API anterior não o envia. */
    minimumMinutes?: number | null;
  };
  monthProfile: { years: number; label: string };
  causes: { key: string; name: string; examples: string; origin: string }[];
  coverage: { municipalities: number; circuits: number; customers: number; minCustomersPerCircuit: number };
  season: SeasonOutlookDto | null;
  state: { code: string; abbreviation: string; name: string };
  distributors: DistributorDto[];
}

export interface ShowcaseDto {
  /** `category` e `categories` chegaram com os filtros (2026-12-14); a API anterior não os envia. */
  products: { title: string; store: string; url: string; photoPath: string; category?: string }[];
  categories?: { slug: string; label: string }[];
  advertiserFormUrl: string | null;
}
