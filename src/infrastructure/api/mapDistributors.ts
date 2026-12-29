import { compareNames } from '../../domain/format/text.ts';
import type { DistributorList } from '../../domain/models/distributorList.ts';
import type { DistributorListDto } from './dtoDistributors.ts';

/** A listagem do estado, sempre em ordem alfabética (nome, depois código), seja qual for a da API. */
export function mapDistributorList(dto: DistributorListDto): DistributorList {
  const items = dto.items.map((item) => ({ ...item, tariff: item.tariff ?? null }));
  items.sort((a, b) => compareNames(a.name, b.name) || a.code.localeCompare(b.code));
  return { dataUntil: dto.dataUntil, items };
}
