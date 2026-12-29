import type { ApplianceType } from '../../models/appliance.ts';
import { type Item, itemOf } from './items.ts';

/** Os aparelhos com que a página abre: poucos, para a pessoa ver como funciona e montar a lista dela. */
const STARTING_TYPES = ['geladeira-duplex', 'ar-9000', 'tv-43'];

export function startingList(types: readonly ApplianceType[]): readonly Item[] {
  return STARTING_TYPES.flatMap((id) => types.filter((type) => type.id === id).map((type) => itemOf(type, id)));
}
