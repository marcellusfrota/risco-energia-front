import { formatNumber } from '../../format/numbers.ts';

const THOUSANDS = /^[1-9]\d{0,2}(\.\d{3})+$/;
const DECIMAL = /^(\d+(\.\d*)?|\.\d+)$/;

/**
 * Número digitado do jeito brasileiro: "0,85", "1.200" (mil e duzentos), "1.200,50", "R$ 0,92" ou "300 W".
 * O ponto sozinho vale como decimal quando não separa milhares ("1.5"). O que não é número vira nulo, nunca zero.
 */
export function parseNumber(text: string): number | null {
  const clean = text.trim().replace(/^R\$\s*/i, '').replace(/\s+[a-z]+$/i, '');
  const comma = clean.split(',');
  if (comma.length > 2) return null;
  const [whole = '', cents] = comma;
  const digits = cents !== undefined || THOUSANDS.test(whole) ? whole.replaceAll('.', '') : whole;
  const plain = cents === undefined ? digits : `${digits}.${cents}`;
  return DECIMAL.test(plain) ? Number(plain) : null;
}

/** Reais; sem centavos, a não ser que peçam. */
export function formatMoney(value: number, digits = 0): string {
  return `R$ ${formatNumber(value, digits)}`;
}
