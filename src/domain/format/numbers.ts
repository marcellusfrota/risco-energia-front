/** Números em pt-BR, com as mesmas regras da v1. Nulo vira um travessão. */

const UNKNOWN = '—';
type Maybe = number | null | undefined;

export function formatNumber(x: Maybe, digits = 1): string {
  if (x == null) return UNKNOWN;
  return x.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatInteger(x: Maybe): string {
  return x == null ? UNKNOWN : Math.round(x).toLocaleString('pt-BR');
}

/** Fração (0 a 1) como percentual inteiro: 0,376 → "38%". */
export function formatPercent(x: Maybe): string {
  return x == null ? UNKNOWN : `${Math.round(x * 100).toLocaleString('pt-BR')}%`;
}

/** Variação com sinal; abaixo de meio ponto percentual, sem sinal. O menos é o tipográfico. */
export function formatSignedPercent(x: Maybe): string {
  if (x == null) return UNKNOWN;
  const sign = x > 0.005 ? '+' : x < -0.005 ? '−' : '';
  return `${sign}${formatPercent(Math.abs(x))}`;
}
