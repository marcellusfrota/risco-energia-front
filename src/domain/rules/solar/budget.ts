import { formatMoney } from '../../format/numbers.ts';
import { plural } from '../../format/text.ts';
import { budgetTime } from './money.ts';
import type { Mode } from './settings.ts';

export const BUDGET_TEXTS = {
  open: 'Comparar com um orçamento',
  title: 'Compare com um orçamento',
  text: 'Já sabe quanto custa instalar? Digite o preço para comparar com o que você gasta hoje.',
  label: 'Preço do sistema instalado, em reais',
};

/** Por quanto tempo o dinheiro do sistema pagaria a conta de luz de hoje. Não fala em retorno. */
export function budgetSentence(amount: number, monthlyBill: number): string | null {
  const time = budgetTime(amount, monthlyBill);
  if (time === null) return null;
  const { years, months } = time;
  const [money, bill] = [formatMoney(amount), formatMoney(monthlyBill)];
  if (years === 0 && months === 0) return `${money} é menos que um mês da sua conta de luz de hoje, de ${bill}.`;
  const parts = [
    ...(years > 0 ? [`${years} ${plural(years, 'ano', 'anos')}`] : []),
    ...(months > 0 ? [`${months} ${plural(months, 'mês', 'meses')}`] : []),
  ];
  return `Com ${money} você pagaria a sua conta de luz de hoje, de ${bill} por mês, durante ${parts.join(' e ')}.`;
}

/** Sem a rede da rua não há conta de luz; com ela, uma parte continua. */
export function budgetCaveat(mode: Mode): string {
  const notPayback = 'Esse não é o tempo para o sistema se pagar.';
  if (mode === 'offGrid') return `${notPayback} Manutenção e troca de peças ficam de fora.`;
  return `${notPayback} Mesmo com painéis solares, uma parte da conta de luz continua. Manutenção e troca de peças também ficam de fora.`;
}
