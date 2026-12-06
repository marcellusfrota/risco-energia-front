import type { Place } from '../domain/models/place.ts';
import type { SequenceData } from '../ui/screens/sequenceData.ts';
import { fortaleza, meta, municipalities, showcase, state } from './fixtures.ts';

/** Pacote de dados SINTÉTICOS das telas, para um lugar. */
export function sequenceData(place: Place = fortaleza, overrides: Partial<SequenceData> = {}): SequenceData {
  return { meta, state, municipalities, place, showcase, ...overrides };
}
