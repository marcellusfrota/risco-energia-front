import { plural } from '../../format/text.ts';
import { budgetTime } from './money.ts';
import { formatMoney } from './numbers.ts';

/** O orçamento da pessoa contado em tempo de conta de luz. Não fala em retorno. */
export function budgetSentence(amount: number, monthlyBill: number): string | null {
  const time = budgetTime(amount, monthlyBill);
  if (time === null) return null;
  const { years, months } = time;
  const parts = [
    ...(years > 0 ? [`${years} ${plural(years, 'ano', 'anos')}`] : []),
    ...(months > 0 ? [`${months} ${plural(months, 'mês', 'meses')}`] : []),
  ];
  return `${formatMoney(amount)} equivalem a ${parts.join(' e ') || 'menos de 1 mês'} do gasto calculado aqui.`;
}

export const BUDGET_CAVEAT = 'Não é o tempo de retorno: com painéis, uma parte da conta de luz continua.';
