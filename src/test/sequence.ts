import type { Place } from '../domain/models/place.ts';
import type { SequenceData } from '../ui/screens/sequenceData.ts';
import { brasilia, dfCities, dfMeta, dfState } from './fixtures-df.ts';
import { ceCities, fortaleza, meta, municipalities, showcase, state } from './fixtures.ts';
import { saoPaulo, spCities, spMeta, spMunicipalities, spState } from './fixtures-sp.ts';

/** Pacote de dados SINTÉTICOS das telas, para um lugar do Ceará. */
export function sequenceData(place: Place = fortaleza, overrides: Partial<SequenceData> = {}): SequenceData {
  return { meta, state, municipalities, withoutSheet: ceCities.withoutSheet, place, showcase, ...overrides };
}

/** O mesmo, para um lugar de São Paulo. */
export function spSequenceData(place: Place = saoPaulo, overrides: Partial<SequenceData> = {}): SequenceData {
  return {
    meta: spMeta,
    state: spState,
    municipalities: spMunicipalities,
    withoutSheet: spCities.withoutSheet,
    place,
    showcase,
    ...overrides,
  };
}

/** O mesmo, para Brasília, a única cidade do Distrito Federal. */
export function dfSequenceData(overrides: Partial<SequenceData> = {}): SequenceData {
  return {
    meta: dfMeta,
    state: dfState,
    municipalities: dfCities.withSheet,
    withoutSheet: dfCities.withoutSheet,
    place: brasilia,
    showcase,
    ...overrides,
  };
}
