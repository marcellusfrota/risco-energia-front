import type { Municipality, MunicipalitySummary } from '../../domain/models/municipality.ts';
import { type PlaceBase, STATE_CODE, STATE_NAME } from '../../domain/models/place.ts';
import type { SeasonEntry } from '../../domain/models/season.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import type {
  MunicipalityDto,
  MunicipalitySummaryDto,
  SeasonEntryDto,
  StateDto,
} from './dto.ts';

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
  };
}

/** O estado ganha o código e o nome que a v1 usa nos endereços (`#m=ce`). */
export function mapState(dto: StateDto): StateOverview {
  return {
    ...mapPlaceBase(dto, STATE_CODE, STATE_NAME),
    kind: 'state',
    municipalityCount: dto.municipalityCount,
    medianMunicipalityHours: dto.medianMunicipalityHours,
    fewestHours: dto.fewestHours.map((m) => ({ ...m })),
    mostHours: dto.mostHours.map((m) => ({ ...m })),
  };
}

export function mapMunicipality(dto: MunicipalityDto): Municipality {
  return {
    ...mapPlaceBase(dto, dto.code, dto.name),
    kind: 'municipality',
    position: dto.position,
    circuits: dto.circuits.map((c) => ({ ...c, chances: { ...c.chances } })),
  };
}

export function mapMunicipalitySummary(dto: MunicipalitySummaryDto): MunicipalitySummary {
  return { ...dto, chances: { ...dto.chances } };
}
