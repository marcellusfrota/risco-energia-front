import type { ApplianceType } from '../../models/appliance.ts';
import { type Item, itemOf } from './items.ts';

/** A casa comum com que a página abre: tipo e quantidade. */
const COMMON_HOUSE: readonly (readonly [string, number])[] = [
  ['geladeira-duplex', 1],
  ['tv-43', 1],
  ['lampada-led', 6],
  ['roteador', 1],
  ['ventilador', 1],
  ['notebook', 1],
  ['ar-9000', 1],
  ['micro-ondas', 1],
  ['lavadora', 1],
  ['ferro', 1],
];

export function commonHouse(types: readonly ApplianceType[]): readonly Item[] {
  const byId = new Map(types.map((type) => [type.id, type]));
  return COMMON_HOUSE.flatMap(([id, quantity]) => {
    const type = byId.get(id);
    return type === undefined ? [] : [itemOf(type, id, quantity)];
  });
}
