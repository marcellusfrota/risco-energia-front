import type { Money } from './estimate.ts';
import type { DaysId } from './input.ts';
import type { Day } from './schedule.ts';

/** Nos botões. No rodapé, mais curto. */
export const BUSINESS_NAME = 'Prepare seu negócio';
export const BUSINESS_TITLE = 'Prepare seu negócio para a falta de luz';
export const BUSINESS_LEAD =
  'Veja quantas horas de gerador ou bateria bastam na maioria das quedas, quanto tempo a luz faltou no seu horário e ' +
  'quanto você vende nesse tempo.';
/** O nome da área do resultado, para o leitor de tela. */
export const BUSINESS_RESULT = 'Resultado';

/** Os campos do dinheiro, como a pessoa responde: as vendas do mês ou o valor da hora. */
export const AMOUNT_FIELD: Readonly<Record<Money['kind'], { readonly label: string; readonly change: string }>> = {
  monthlySales: { label: 'Vendas por mês', change: 'Já sei o valor por hora' },
  perHour: { label: 'Valor por hora', change: 'Usar as vendas do mês' },
};
export const COST_FIELD = {
  label: 'Custo a cada queda',
  help: 'Opcional: mercadoria perdida ou máquina para religar.',
} as const;

export const SCHEDULE_FIELDS = {
  opens: 'Abre', closes: 'Fecha', nextDay: 'No dia seguinte', neverCloses: 'Não fecha', days: 'Dias', customDays: 'Dias em que abre',
} as const;
export const DAYS_OPTIONS: readonly { readonly id: DaysId; readonly name: string }[] = [
  { id: 'weekdays', name: 'Segunda a sexta' },
  { id: 'mondayToSaturday', name: 'Segunda a sábado' },
  { id: 'everyDay', name: 'Todos os dias' },
  { id: 'custom', name: 'Escolher os dias' },
];
export const DAY_BOXES: readonly { readonly day: Day; readonly short: string; readonly name: string }[] = [
  { day: 0, short: 'Seg', name: 'segunda' },
  { day: 1, short: 'Ter', name: 'terça' },
  { day: 2, short: 'Qua', name: 'quarta' },
  { day: 3, short: 'Qui', name: 'quinta' },
  { day: 4, short: 'Sex', name: 'sexta' },
  { day: 5, short: 'Sáb', name: 'sábado' },
  { day: 6, short: 'Dom', name: 'domingo' },
];

export const CALCULATE = 'Calcular';
export const LOADING_CITY = 'Carregando os dados da cidade…';
export const BUSINESS_SEARCH = {
  off: 'A lista de cidades não está disponível agora.',
  offline: 'Sem internet, a conta não abre. Ela volta sozinha com a internet.',
} as const;

export const noCityData = (city: string) => `${city} ainda não tem dados suficientes para esta conta.`;
export const noStateData = (inState: string) => `A conta ainda não está disponível ${inState}.`;
export const cityOff = (city: string) => `Não conseguimos carregar os dados de ${city}.`;

export const BUSINESS_PRIVACY = 'A conta é feita aqui na página: nada do que você digita é guardado nem enviado.';

/** O que está errado em cada campo e como preencher. */
export const WRONG = {
  city: 'Digite o nome da cidade.',
  monthlySales: 'Digite quanto você vende por mês, como 50.000.',
  perHour: 'Digite quanto vale uma hora aberta, como 200.',
  outageCost: 'Digite um valor em reais, como 500, ou deixe em branco.',
  days: 'Marque pelo menos um dia.',
} as const;
