import { useShowcase } from '../../application/queries/queries.ts';
import type { SequenceData } from '../screens/sequenceData.ts';
import { optionalShowcase } from './combineQueries.ts';
import { type PlaceState, usePlaceBase } from './usePlaceBase.ts';

/** Dados das telas de um lugar: os dele e a vitrine, que não impede as telas quando falha. */
export function usePlaceData(code: string): PlaceState<SequenceData> {
  const base = usePlaceBase(code);
  const showcase = optionalShowcase(useShowcase());
  if (base.status !== 'ready') return base;
  if (!showcase) return { status: 'loading' };
  const { cities, ...data } = base.data;
  return {
    status: 'ready',
    data: { ...data, municipalities: cities.withSheet, withoutSheet: cities.withoutSheet, showcase },
  };
}
