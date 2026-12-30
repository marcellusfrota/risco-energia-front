import type { DayTable, HourProfile } from '../../domain/models/hourProfile.ts';
import type { Municipality } from '../../domain/models/municipality.ts';
import type { PlaceBase } from '../../domain/models/place.ts';
import type { SeasonEntry } from '../../domain/models/season.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import type { StateRef } from '../../domain/models/states.ts';
import type { DayTableDto, HourProfileDto, MunicipalityDto, SeasonEntryDto, StateDto } from './dto.ts';

function mapSeasonEntry(dto: SeasonEntryDto | null): SeasonEntry | null {
  if (!dto) return null;
  return {
    mean: dto.mean,
    minimum: dto.minimum,
    maximum: dto.maximum,
    scenarios: dto.scenarios ? { ...dto.scenarios } : null,
    elNinoRange: dto.elNinoRange,
  };
}

function mapPlaceBase(dto: StateDto | MunicipalityDto, code: string, name: string): PlaceBase {
  return {
    code,
    name,
    circuitCount: dto.circuitCount,
    customers: dto.customers,
    hours: dto.hours,
    interruptions: dto.interruptions,
    chances: { ...dto.chances },
    monthShares: [...dto.monthShares],
    causeShares: [...dto.causeShares],
    season: mapSeasonEntry(dto.season),
    highlights: { ...dto.highlights },
    duration: dto.duration ? { ...dto.duration, bandShares: [...dto.duration.bandShares] } : null,
    restoration: dto.restoration ? { ...dto.restoration, stillOut: [...dto.restoration.stillOut] } : null,
  };
}

const mapDayTable = (dto: DayTableDto): DayTable => ({ weekday: [...dto.weekday], saturday: [...dto.saturday], sunday: [...dto.sunday] });

function mapHourProfile(dto: HourProfileDto | null | undefined): HourProfile | null {
  return dto ? { hours: mapDayTable(dto.hours), outages: mapDayTable(dto.outages) } : null;
}

/** A rota do estado não traz o código nem o nome: vêm da lista dos estados (`#m=sp`). */
export function mapState(dto: StateDto, ref: StateRef): StateOverview {
  return {
    ...mapPlaceBase(dto, ref.code, ref.name),
    kind: 'state',
    municipalityCount: dto.municipalityCount,
    medianMunicipalityHours: dto.medianMunicipalityHours,
    fewestHours: dto.fewestHours.map((m) => ({ ...m })),
    mostHours: dto.mostHours.map((m) => ({ ...m })),
    hourProfile: mapHourProfile(dto.hourProfile),
  };
}

export function mapMunicipality(dto: MunicipalityDto): Municipality {
  return {
    ...mapPlaceBase(dto, dto.code, dto.name),
    kind: 'municipality',
    position: dto.position,
    circuits: dto.circuits.map((c) => ({ ...c, chances: { ...c.chances } })),
    state: dto.state,
    distributors: dto.distributors.map((d) => ({ code: d.code, name: d.name })),
    yearComparison: dto.yearComparison ? { ...dto.yearComparison, monthsOut: [...dto.yearComparison.monthsOut] } : null,
    monthlyHours: dto.monthlyHours?.map(({ month, hours }) => ({ month, hours })) ?? null,
  };
}
