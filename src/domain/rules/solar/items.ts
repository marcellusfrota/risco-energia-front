import type { ApplianceModel, ApplianceType, ApplianceUsage, ModelUnit } from '../../models/appliance.ts';

/** Uma linha da lista da pessoa. */
export interface Item {
  readonly id: string;
  /** Tipo da lista publicada; nulo no aparelho que a pessoa cadastrou. */
  readonly typeId: string | null;
  readonly name: string;
  /** Marca, modelo e tamanho, quando a pessoa escolheu um. */
  readonly model: string | null;
  readonly quantity: number;
  readonly usage: ApplianceUsage;
  /** Horas ou minutos por dia, ou lavagens por semana; 24 no que fica sempre ligado. */
  readonly use: number;
  readonly watts: number;
  /** Consumo de um mês (sempre ligado) ou de uma lavagem, em kWh. */
  readonly energyKwh: number | null;
  /** Fica ligado quando falta luz? */
  readonly inOutage: boolean;
  readonly motor: boolean;
  /** Liga e desliga sozinho: o valor é o máximo. */
  readonly maximum: boolean;
}

/** O que a maioria quer ligado quando falta luz; já entra marcado. */
const ESSENTIAL = /^(geladeira|frigobar|freezer|tv-\d|lampada|roteador|modem|internet|ventilador|notebook)/;

export function itemOf(type: ApplianceType, id: string, quantity = 1): Item {
  return {
    id,
    typeId: type.id,
    name: type.name,
    model: null,
    quantity,
    usage: type.usage,
    use: type.defaultUse ?? 24,
    watts: type.watts,
    energyKwh: type.energyKwh,
    inOutage: ESSENTIAL.test(type.id),
    motor: type.motor,
    maximum: type.maximum,
  };
}

/** "Marca Modelo, 400 L". */
export function modelLabel({ brand, model, size }: ApplianceModel): string {
  return `${brand} ${model}${size === null ? '' : `, ${size}`}`;
}

/** Troca o valor típico pelo do modelo; sem modelo, volta ao típico. A quantidade e o uso ficam como estão. */
export function withModel(item: Item, model: ApplianceModel | null, unit: ModelUnit, type: ApplianceType): Item {
  if (model === null) return { ...item, model: null, watts: type.watts, energyKwh: type.energyKwh };
  const measured = unit === 'w' ? { watts: Math.round(model.value) } : { energyKwh: model.value };
  return { ...item, model: modelLabel(model), watts: type.watts, energyKwh: type.energyKwh, ...measured };
}

/** O que a pessoa preenche no aparelho que não está na lista: as horas por dia ou o consumo do mês. */
export interface FreeAppliance {
  readonly name: string;
  readonly watts: number;
  readonly hours: number | null;
  readonly monthlyKwh: number | null;
  readonly motor: boolean;
}

export function freeItem(id: string, { name, watts, hours, monthlyKwh, motor }: FreeAppliance): Item {
  const measured = monthlyKwh !== null;
  return {
    id,
    typeId: null,
    name,
    model: null,
    quantity: 1,
    usage: measured ? 'always' : 'hours',
    use: measured ? 24 : (hours ?? 0),
    watts,
    energyKwh: monthlyKwh,
    inOutage: false,
    motor,
    maximum: false,
  };
}
