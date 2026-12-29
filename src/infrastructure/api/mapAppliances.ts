import type { ApplianceModelList } from '../../domain/models/appliance.ts';
import type { ApplianceModelsDto } from './dtoAppliances.ts';

export function mapApplianceModels(dto: ApplianceModelsDto): ApplianceModelList {
  return {
    group: dto.group,
    unit: dto.unit,
    items: dto.items.map(([brand, model, size, value]) => ({ brand, model, size, value })),
  };
}
