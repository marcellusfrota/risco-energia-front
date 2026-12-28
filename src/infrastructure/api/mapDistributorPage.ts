import type { DataQuality, ModelCheck } from '../../domain/models/distributorData.ts';
import type { DistributorCities, DistributorCity, DistributorPage } from '../../domain/models/distributorPage.ts';
import type {
  DistributorCharacter,
  DistributorSeries,
  ExclusionShares,
  PeriodValues,
} from '../../domain/models/distributorSeries.ts';
import type { DistributorCityDto, DistributorPageDto } from './dtoDistributors.ts';
import type { DataQualityDto, ExclusionSharesDto, PeriodValuesDto } from './dtoDistributorSeries.ts';

const exclusionsOf = (dto: ExclusionSharesDto | null): ExclusionShares | null => (dto === null ? null : { ...dto });

const periodOf = (dto: PeriodValuesDto): PeriodValues => ({ ...dto, exclusions: exclusionsOf(dto.exclusions) });

function seriesOf(dto: DistributorPageDto['series']): DistributorSeries {
  const { recent } = dto;
  return {
    years: dto.years.map((y) => ({ ...y, missingMonths: [...y.missingMonths], exclusions: exclusionsOf(y.exclusions) })),
    recent: recent === null
      ? null
      : { ...recent, monthsOut: [...recent.monthsOut], current: periodOf(recent.current), previous: periodOf(recent.previous) },
  };
}

function characterOf(dto: DistributorPageDto['character']): DistributorCharacter {
  return {
    periodLabel: dto.periodLabel,
    duration: dto.duration === null ? null : { ...dto.duration },
    worstDays: dto.worstDays === null ? null : { share: dto.worstDays.share, days: dto.worstDays.days.map((d) => ({ ...d })) },
    plannedShare: dto.plannedShare,
    startHourShares: dto.startHourShares === null ? null : [...dto.startHourShares],
  };
}

/** Linha oculta (poucos consumidores): só o nome, nunca os números, mesmo que a resposta os traga. */
function cityOf(dto: DistributorCityDto): DistributorCity {
  return dto.hidden ? { ...dto, hours: null, ratio: null, band: null } : { ...dto };
}

function citiesOf(dto: DistributorPageDto['cities'], state: string, distributor: string): DistributorCities {
  return {
    meanHours: dto.meanHours,
    withSheet: dto.withSheet.map(cityOf),
    // No formato da lista do estado, para a tabela das cidades sem ficha servir aqui também.
    withoutSheet: dto.withoutSheet.map((c) => ({ code: c.code, name: c.name, state, distributors: [distributor], reason: c.reason })),
  };
}

function qualityOf(dto: DataQualityDto): DataQuality {
  return {
    ...dto,
    missingMonths: [...dto.missingMonths],
    byYear: dto.byYear.map((y) => ({ ...y, shortSegments: y.shortSegments ?? null })),
    municipalityAccuracy: dto.municipalityAccuracy === null ? null : { ...dto.municipalityAccuracy },
  };
}

/** Só os critérios: o código interno do modelo não ajuda quem lê. */
function modelOf(dto: DistributorPageDto['model']): ModelCheck {
  return { week: dto.week.criteria.map((c) => ({ ...c })), month: dto.month.criteria.map((c) => ({ ...c })) };
}

/** A página da distribuidora, do estado `state` (sigla em minúsculas). */
export function mapDistributorPage(dto: DistributorPageDto, state: string): DistributorPage {
  return {
    code: dto.code,
    name: dto.name,
    state,
    header: { ...dto.header },
    series: seriesOf(dto.series),
    character: characterOf(dto.character),
    cities: citiesOf(dto.cities, state, dto.code),
    dataQuality: qualityOf(dto.dataQuality),
    model: modelOf(dto.model),
  };
}
