/** Um intervalo aceito num campo de número. */
export interface Range {
  readonly min: number;
  readonly max: number;
  /** O que se pode escrever depois do número, em minúsculas. Qualquer outra palavra é erro. */
  readonly units?: readonly string[];
  /** Só números inteiros. */
  readonly whole?: true;
}

export function isWithin(value: number, { min, max }: Range): boolean {
  return Number.isFinite(value) && value >= min && value <= max;
}

const THOUSANDS = /^[1-9]\d{0,2}(\.\d{3})+$/;
const DECIMAL = /^(\d+(\.\d*)?|\.\d+)$/;

const THOUSAND_WORD = /\s*mil$/i;

/**
 * Número digitado do jeito brasileiro: "0,85", "1.200" (mil e duzentos), "1.200,50", "R$ 0,92" ou "20 mil".
 * O ponto sozinho vale como decimal quando não separa milhares ("1.5"). O que não é número vira nulo, nunca zero.
 */
export function parseNumber(text: string): number | null {
  const clean = text.trim().replace(/^R\$\s*/i, '');
  const comma = clean.replace(THOUSAND_WORD, '').split(',');
  if (comma.length > 2) return null;
  const [whole = '', cents] = comma;
  const digits = cents !== undefined || THOUSANDS.test(whole) ? whole.replaceAll('.', '') : whole;
  const plain = cents === undefined ? digits : `${digits}.${cents}`;
  if (!DECIMAL.test(plain)) return null;
  return THOUSAND_WORD.test(clean) ? Number(plain) * 1000 : Number(plain);
}

/**
 * O número de um campo, dentro do limite dele. Aceita a unidade do próprio campo ("300 W"); com outra ("1,5 kW"), é nulo:
 * ficar só com o número mudaria a conta sem a pessoa ver.
 */
export function readNumber(text: string, range: Range): number | null {
  const clean = text.trim();
  const word = /\p{L}+$/u.exec(clean)?.[0] ?? '';
  const isUnit = range.units?.includes(word.toLowerCase()) ?? false;
  const value = parseNumber(isUnit ? clean.slice(0, -word.length) : clean);
  if (value === null || !isWithin(value, range)) return null;
  return range.whole === true && !Number.isInteger(value) ? null : value;
}
