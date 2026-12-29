import { useState } from 'react';
import { formatDecimal } from '../../domain/format/numbers.ts';
import type { Range } from '../../domain/rules/solar/limits.ts';
import { readNumber } from '../../domain/rules/solar/numbers.ts';

interface Options {
  /** O valor que a conta usa; nulo no campo opcional vazio. */
  readonly value: number | null;
  readonly range: Range;
  /** Casas decimais mostradas. */
  readonly digits: number;
  readonly optional: boolean;
  readonly onChange: (value: number | null) => void;
}

/**
 * Número digitado do jeito brasileiro. A conta muda a cada tecla que forma um número dentro do limite; o que não serve
 * só é apontado ao sair do campo, e até lá vale o último número bom.
 */
export function useNumberText({ value, range, digits, optional, onChange }: Options) {
  // O que a pessoa está digitando; nulo quando o campo mostra o valor da conta.
  const [text, setText] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);

  /** O número digitado, `null` para o campo opcional vazio ou `undefined` para o que não serve. */
  const read = (typed: string): number | null | undefined => {
    if (optional && typed.trim() === '') return null;
    return readNumber(typed, range) ?? undefined;
  };

  // O valor mudou por outro caminho (os botões de mais e menos): o que estava digitado sai do campo.
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (text !== null && read(text) !== value) {
      setText(null);
      setInvalid(false);
    }
  }

  const type = (typed: string) => {
    setText(typed);
    setInvalid(false);
    const next = read(typed);
    if (next !== undefined) onChange(next);
  };

  const commit = () => {
    if (text === null) return;
    if (read(text) === undefined) setInvalid(true);
    else setText(null);
  };

  const format = (n: number) => formatDecimal(n, digits);
  const error = invalid
    ? `Digite ${range.whole === true ? 'um número inteiro, ' : ''}de ${formatDecimal(range.min)} a ${formatDecimal(range.max)}.${value === null ? '' : ` A conta segue com ${format(value)}.`}`
    : null;
  return { shown: text ?? (value === null ? '' : format(value)), error, type, commit };
}
