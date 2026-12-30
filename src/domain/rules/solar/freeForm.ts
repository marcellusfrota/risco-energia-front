import { type Range, readNumber } from '../../format/typedNumber.ts';
import { MAX_NAME_LENGTH } from './draft.ts';
import type { FreeAppliance } from './items.ts';
import { MONTHLY_KWH, USE, WATTS } from './limits.ts';

/** O formulário do aparelho fora da lista, como a pessoa digitou. */
export interface FreeForm {
  readonly name: string;
  readonly watts: string;
  /** Como ela sabe o uso: horas por dia ou o consumo do mês. */
  readonly measure: 'hours' | 'month';
  readonly amount: string;
  readonly motor: boolean;
}

export const EMPTY_FREE_FORM: FreeForm = { name: '', watts: '', measure: 'hours', amount: '', motor: false };

export type FreeFormErrors = Partial<Record<'name' | 'watts' | 'amount', string>>;

const AMOUNT: Readonly<Record<FreeForm['measure'], { readonly range: Range; readonly error: string }>> = {
  hours: { range: USE.hours, error: 'Digite as horas por dia, de 0 a 24.' },
  month: { range: MONTHLY_KWH, error: 'Digite o consumo em kWh por mês, de 0,1 a 5.000.' },
};

/** O aparelho pronto para a lista ou o que falta em cada campo. */
export function readFreeForm(form: FreeForm): { readonly appliance: FreeAppliance } | { readonly errors: FreeFormErrors } {
  const name = form.name.trim().slice(0, MAX_NAME_LENGTH);
  const watts = readNumber(form.watts, WATTS);
  const { range, error } = AMOUNT[form.measure];
  const amount = readNumber(form.amount, range);
  if (name === '' || watts === null || amount === null) {
    return {
      errors: {
        ...(name === '' && { name: 'Escreva o nome do aparelho.' }),
        ...(watts === null && { watts: 'Digite a potência em W, de 1 a 20.000.' }),
        ...(amount === null && { amount: error }),
      },
    };
  }
  const hourly = form.measure === 'hours';
  return { appliance: { name, watts, hours: hourly ? amount : null, monthlyKwh: hourly ? null : amount, motor: form.motor } };
}
