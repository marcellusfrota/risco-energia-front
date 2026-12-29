// Aparelhos e preços para os testes da calculadora: os tipos têm os valores publicados em 29/12/2026; os modelos são inventados.
import type { ApplianceList, ApplianceModelList, ApplianceType } from '../domain/models/appliance.ts';
import type { Sun } from '../domain/models/sun.ts';
import type { Tariff } from '../domain/models/tariff.ts';
import { type Item, itemOf } from '../domain/rules/solar/items.ts';

export const enelCeTariff: Tariff = {
  full: 0.70175, compensated: 0.46047, wireB: 0.28371, validFrom: '2026-08-26', validUntil: '2027-04-21', checkedOn: '2026-12-29',
};
export const enelSpTariff: Tariff = {
  full: 0.78938, compensated: 0.50978, wireB: 0.21208, validFrom: '2026-07-04', validUntil: '2027-07-03', checkedOn: '2026-12-29',
};
export const neoenergiaBrasiliaTariff: Tariff = {
  full: 0.83429, compensated: 0.5057, wireB: 0.15179, validFrom: '2026-10-22', validUntil: '2027-10-21', checkedOn: '2026-12-29',
};
export const fortalezaSun: Sun = { year: 5.49, worstMonth: 4.46 };
export const saoPauloSun: Sun = { year: 4.64, worstMonth: 4.13 };

const base = { defaultUse: null, energyKwh: null, group: null, motor: false, maximum: false, sources: ['cemig'] } as const;
const KITCHEN = 'Cozinha';
const LAUNDRY = 'Roupas e limpeza';

export const fridge: ApplianceType = {
  ...base, id: 'geladeira-duplex', name: 'Geladeira duplex', category: KITCHEN, usage: 'always', watts: 120, energyKwh: 25.15,
  group: 'geladeira', motor: true, sources: ['inmetro', 'cemig'],
};
export const applianceTypes: readonly ApplianceType[] = [
  fridge,
  { ...base, id: 'micro-ondas', name: 'Micro-ondas', category: KITCHEN, usage: 'minutes', defaultUse: 20, watts: 1400 },
  { ...base, id: 'ventilador', name: 'Ventilador', category: 'Ventilação e ar-condicionado', usage: 'hours', defaultUse: 8, watts: 118, motor: true },
  {
    ...base, id: 'ar-9000', name: 'Ar-condicionado 9.000 BTU', category: 'Ventilação e ar-condicionado', usage: 'hours', defaultUse: 8,
    watts: 798, motor: true, maximum: true,
  },
  { ...base, id: 'tv-43', name: 'TV de 43 polegadas', category: 'TV, som e jogos', usage: 'hours', defaultUse: 5, watts: 61, group: 'televisao' },
  { ...base, id: 'notebook', name: 'Notebook', category: 'Computador e internet', usage: 'hours', defaultUse: 8, watts: 30 },
  { ...base, id: 'roteador', name: 'Internet (roteador)', category: 'Computador e internet', usage: 'hours', defaultUse: 24, watts: 10 },
  { ...base, id: 'lampada-led', name: 'Lâmpada LED', category: 'Iluminação', usage: 'hours', defaultUse: 5, watts: 8 },
  { ...base, id: 'lavadora', name: 'Máquina de lavar', category: LAUNDRY, usage: 'washes', defaultUse: 3, watts: 500, energyKwh: 0.4, motor: true },
  { ...base, id: 'ferro', name: 'Ferro de passar', category: LAUNDRY, usage: 'minutes', defaultUse: 25, watts: 1000, maximum: true },
  { ...base, id: 'chuveiro', name: 'Chuveiro elétrico', category: 'Banheiro', usage: 'minutes', defaultUse: 40, watts: 5000 },
];

/** Uma casa comum, com dez aparelhos: gasta 307 kWh por mês. */
export const commonHouse: readonly Item[] = [
  'geladeira-duplex', 'tv-43', 'lampada-led', 'roteador', 'ventilador', 'notebook', 'ar-9000', 'micro-ondas', 'lavadora', 'ferro',
].map((id) => itemOf(applianceTypes.find((type) => type.id === id) ?? fridge, id, id === 'lampada-led' ? 6 : 1));

export const appliances: ApplianceList = {
  generatedAt: '2026-12-29T15:00:00Z',
  sources: [
    { id: 'inmetro', name: 'Inmetro, Programa Brasileiro de Etiquetagem', url: 'https://dados.gov.br/pbe', readOn: '2026-12-29' },
    { id: 'cemig', name: 'Cemig, Guia do Melhor Consumo', url: null, readOn: '2026-12-29' },
  ],
  types: applianceTypes,
  groups: [
    { id: 'geladeira', name: 'Geladeiras', unit: 'kwh_month', modelCount: 3 },
    { id: 'televisao', name: 'Televisões', unit: 'w', modelCount: 1 },
  ],
};

export const fridgeModels: ApplianceModelList = {
  group: 'geladeira',
  unit: 'kwh_month',
  items: [
    { brand: 'Marca B', model: 'Gelo 400', size: '400 L', value: 40 },
    { brand: 'Marca A', model: 'Frio 300', size: '300 L', value: 20 },
    { brand: 'Marca Á', model: 'Frio 320', size: null, value: 22.5 },
  ],
};
