import type { Meta } from '../../domain/models/meta.ts';
import type { SeasonOutlook } from '../../domain/models/season.ts';
import type { MetaDto, SeasonOutlookDto } from './dto.ts';

function mapSeasonOutlook(dto: SeasonOutlookDto | null): SeasonOutlook | null {
  if (!dto) return null;
  return {
    year: dto.year,
    referenceYears: dto.referenceYears,
    useClimate: dto.useClimate,
    elNinoSeasons: dto.elNinoSeasons,
    firstElNinoYear: dto.firstElNinoYear,
    referenceRainRange: dto.referenceRainRange,
    scenarios: dto.scenarios.map((s) => ({
      id: s.id,
      name: s.name,
      rain: s.rain,
      temperature: s.temperature,
      extrapolation: s.extrapolation,
      // Lista da API → dicionário por mecanismo, como as telas consultam.
      mechanisms: Object.fromEntries(s.mechanisms.map((m) => [m.name, m.change])),
    })),
  };
}

export function mapMeta(dto: MetaDto): Meta {
  return {
    generatedLabel: dto.generatedLabel,
    notice: dto.notice,
    forecast: { ...dto.forecast },
    sheet: {
      ...dto.sheet,
      excludedMonths: [...dto.sheet.excludedMonths],
      minimumMinutes: dto.sheet.minimumMinutes ?? null,
    },
    monthProfile: { ...dto.monthProfile },
    causes: dto.causes.map((c) => ({ ...c })),
    coverage: { ...dto.coverage },
    season: mapSeasonOutlook(dto.season),
    state: { code: dto.state.code, abbreviation: dto.state.abbreviation, name: dto.state.name },
    distributors: dto.distributors.map((d) => ({
      code: d.code,
      name: d.name,
      notes: { week: d.notes.week.map((n) => ({ ...n })), month: d.notes.month.map((n) => ({ ...n })) },
    })),
  };
}
