import type { Tariff } from '../../models/tariff.ts';

/** Parte do Fio B cobrada de quem instala agora, por ano (Lei 14.300/2022, art. 27). De 2029 em diante, sem regra. */
export const WIRE_SHARE: Readonly<Partial<Record<number, number>>> = {
  2023: 0.15,
  2024: 0.3,
  2025: 0.45,
  2026: 0.6,
  2027: 0.75,
  2028: 0.9,
};

/** Percentual do Encargo Complementar de Recursos, o ECR, por ano (ANEEL, 16/12/2026). Muda à mão, quando a ANEEL publicar outro. */
export const CHARGE_FACTOR: Readonly<Partial<Record<number, number>>> = { 2027: 0.529 };
const FIRST_CHARGE_YEAR = 2027;

/** Quando estas regras foram lidas. */
export const CREDIT_RULES_READ_ON = '2026-12-29';

/** O que se paga por kWh que vai para a rede e volta, em reais e sem impostos. */
export interface SharedEnergyCost {
  readonly wire: number;
  readonly charge: number;
  /** De que ano é o percentual do encargo; nulo quando ele ainda não era cobrado. */
  readonly chargeYear: number | null;
}

/** O percentual do ano ou, se a ANEEL ainda não publicou, o último conhecido. */
function chargeFactor(year: number): { readonly factor: number; readonly year: number | null } {
  if (year < FIRST_CHARGE_YEAR) return { factor: 0, year: null };
  for (let known = year; known >= FIRST_CHARGE_YEAR; known -= 1) {
    const factor = CHARGE_FACTOR[known];
    if (factor !== undefined) return { factor, year: known };
  }
  return { factor: 0, year: null };
}

/** Nulo no ano sem regra publicada. */
export function sharedEnergyCost(tariff: Tariff, year: number): SharedEnergyCost | null {
  const share = WIRE_SHARE[year];
  if (share === undefined) return null;
  const wire = share * tariff.wireB;
  const { factor, year: chargeYear } = chargeFactor(year);
  return { wire, charge: factor * (tariff.compensated - wire), chargeYear };
}

/** O ano da conta com painéis: quem instala agora já paga pela regra de 2027. */
export function creditYear(currentYear: number): number {
  return Math.max(FIRST_CHARGE_YEAR, currentYear);
}
