/** Respostas de `/v1/appliances`, espelho do esquema `appliances.py` da API. */
import type { ApplianceList, ModelUnit } from '../../domain/models/appliance.ts';

/** Chega com os mesmos nomes do domínio. */
export type ApplianceListDto = ApplianceList;

/** `GET /v1/appliances/{group}/models`: cada linha é marca, modelo, tamanho e valor. */
export interface ApplianceModelsDto {
  readonly group: string;
  readonly unit: ModelUnit;
  readonly items: readonly (readonly [string, string, string | null, number])[];
}
