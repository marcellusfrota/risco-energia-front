/** Números em pt-BR, com as mesmas regras da v1. Nulo vira um travessão. */

const UNKNOWN = '—';
type Maybe = number | null | undefined;

export function formatNumber(x: Maybe, digits = 1): string {
  if (x == null) return UNKNOWN;
  return x.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Até `maximum` casas, sem zeros à direita: 5,12 e 5. */
export function formatDecimal(x: number, maximum = 2): string {
  return x.toLocaleString('pt-BR', { maximumFractionDigits: maximum });
}

/** Reais; sem centavos, a não ser que peçam. */
export function formatMoney(value: number, digits = 0): string {
  return `R$ ${formatNumber(value, digits)}`;
}

export function formatInteger(x: Maybe): string {
  return x == null ? UNKNOWN : Math.round(x).toLocaleString('pt-BR');
}

/** Fração (0 a 1) como percentual inteiro: 0,376 → "38%". */
export function formatPercent(x: Maybe): string {
  return x == null ? UNKNOWN : `${Math.round(x * 100).toLocaleString('pt-BR')}%`;
}

/**
 * Parcela (0 a 1): abaixo de 1%, com uma casa, para não sumir como "0%" (0,003 → "0,3%"). A parcela
 * positiva que nem com uma casa aparece (0,0003) vira "menos de 0,1%": houve casos, não foi zero.
 */
export function formatShare(x: Maybe): string {
  if (x == null) return UNKNOWN;
  if (x > 0 && x < 0.01) {
    const text = formatNumber(x * 100, 1);
    return text === '0,0' ? 'menos de 0,1%' : `${text}%`;
  }
  return formatPercent(x);
}

export interface ChanceParts {
  readonly qualifier: 'mais de' | 'menos de' | null;
  readonly value: string;
}

/**
 * Chance (0 a 1) em percentual inteiro, sem chegar a 0% nem a 100%: é estimativa, nunca certeza.
 * O que arredondaria para 100% vira "mais de 99%"; para 0%, "menos de 1%".
 */
export function chanceParts(x: Maybe): ChanceParts {
  if (x == null) return { qualifier: null, value: UNKNOWN };
  const rounded = Math.round(x * 100);
  if (rounded >= 100) return { qualifier: 'mais de', value: '99%' };
  if (rounded <= 0) return { qualifier: 'menos de', value: '1%' };
  return { qualifier: null, value: formatPercent(x) };
}

export function formatChance(x: Maybe): string {
  const { qualifier, value } = chanceParts(x);
  return qualifier ? `${qualifier} ${value}` : value;
}

/** Variação com sinal; abaixo de meio ponto percentual, sem sinal. O menos é o tipográfico. */
export function formatSignedPercent(x: Maybe): string {
  if (x == null) return UNKNOWN;
  const sign = x > 0.005 ? '+' : x < -0.005 ? '−' : '';
  return `${sign}${formatPercent(Math.abs(x))}`;
}
