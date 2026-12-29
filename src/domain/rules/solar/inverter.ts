import type { Item } from './items.ts';
import { roundUp } from './rounding.ts';

/** Com a rede, o inversor também precisa dar conta de boa parte da potência dos painéis (CRESESB). */
const PANEL_SHARE = 0.75;

const watts = (items: readonly Item[]) => items.reduce((sum, item) => sum + item.quantity * item.watts, 0);
/** Em kW, de 0,1 em 0,1, sempre para cima. */
const inTenths = (value: number) => roundUp(value / 100) / 10;

/** Sem a rede: tudo ligado ao mesmo tempo. */
export function offGridInverterKw(items: readonly Item[]): number {
  return inTenths(watts(items));
}

/** Com a rede: o que fica ligado na falta de luz ou a parte dos painéis, o que for maior. */
export function gridInverterKw(items: readonly Item[], panelsKw: number): number {
  return inTenths(Math.max(watts(items.filter((item) => item.inOutage)), PANEL_SHARE * panelsKw * 1000));
}
