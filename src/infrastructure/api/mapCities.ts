import { UnexpectedResponseError } from '../../application/errors.ts';
import type { MunicipalitySummary, StateCities } from '../../domain/models/municipality.ts';
import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';
import type { StateMunicipalityDto } from './dtoStates.ts';

function withSheet(dto: StateMunicipalityDto): MunicipalitySummary {
  const { customers, position, chances } = dto;
  if (customers === null || position === null || chances === null) {
    throw new UnexpectedResponseError(200, 'invalid_response', `A API mandou ${dto.name} sem números e sem motivo.`);
  }
  return {
    code: dto.code, name: dto.name, customers, hours: dto.hours, position, chances: { ...chances }, distributors: [...dto.distributors],
    sun: dto.sun ?? null,
  };
}

/** Separa a lista do estado: cidades com ficha e, à parte, as sem ficha com o motivo. */
export function mapCities(items: readonly StateMunicipalityDto[], state: string): StateCities {
  const cities: MunicipalitySummary[] = [];
  const without: CityWithoutSheet[] = [];
  for (const dto of items) {
    if (dto.withoutSheet === null) cities.push(withSheet(dto));
    else {
      without.push({
        code: dto.code, name: dto.name, state, distributors: [...dto.distributors], reason: dto.withoutSheet, sun: dto.sun ?? null,
      });
    }
  }
  return { withSheet: cities, withoutSheet: without };
}
