// Respostas das rotas por estado (`/v1/states…`), como chegam (camelCase). Espelho de `presentation/schemas` da API.
import type { Sun } from '../../domain/models/sun.ts';
import type { ChancesDto } from './dto.ts';

export interface StateSummaryDto {
  code: string;
  abbreviation: string;
  name: string;
  municipalityCount: number;
  dataUntil: string;
}

export interface StateListDto {
  items: StateSummaryDto[];
}

export interface NoteDto {
  criterion: string;
  value: number;
  limit: number;
}

export interface DistributorDto {
  code: string;
  name: string;
  notes: { week: NoteDto[]; month: NoteDto[] };
}

/** Cidade da lista do estado; sem ficha, os números vêm nulos e `withoutSheet` traz o motivo. */
export interface StateMunicipalityDto {
  code: string;
  name: string;
  distributors: string[];
  customers: number | null;
  hours: number | null;
  position: number | null;
  chances: ChancesDto | null;
  withoutSheet: 'served_by_neighbors' | 'incomplete_data' | 'no_records' | null;
  /** A API anterior a dezembro de 2026 não manda. */
  sun?: Sun | null;
}

export interface StateMunicipalityListDto {
  items: StateMunicipalityDto[];
}
