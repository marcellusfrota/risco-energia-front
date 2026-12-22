import type { CityBand } from '../../models/distributorPage.ts';
import { formatNumber } from '../../format/numbers.ts';

export const BAND_LABELS: Readonly<Record<CityBand, string>> = {
  below: 'abaixo da média',
  near: 'perto da média',
  above: 'acima da média',
};

export const BAND_RULE =
  'Abaixo da média: menos de 0,8 vez a média da distribuidora. Perto da média: de 0,8 a 1,25. Acima da média: mais de 1,25.';

/** A média da distribuidora, o que a razão quer dizer e de onde vêm as horas de cada cidade. */
export function citiesIntro(name: string, meanHours: number | null, periodLabel: string): string[] {
  if (meanHours === null) return [`Não há registros suficientes para calcular a média da ${name}.`];
  return [
    `A média da ${name} foi de ${formatNumber(meanHours)} horas sem energia por consumidor, de ${periodLabel}.`,
    'A razão compara cada cidade com essa média: 1 é igual à média; 1,25 é 25% a mais.',
    `As horas de cada cidade contam só os circuitos da ${name}.`,
  ];
}
