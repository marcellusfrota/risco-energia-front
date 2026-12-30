import type { HourProfile } from './hourProfile.ts';
import type { PlaceBase } from './place.ts';

export interface RankedMunicipality {
  readonly code: string;
  readonly name: string;
  readonly hours: number | null;
}

export interface StateOverview extends PlaceBase {
  readonly kind: 'state';
  readonly municipalityCount: number;
  readonly medianMunicipalityHours: number | null;
  readonly fewestHours: readonly RankedMunicipality[];
  readonly mostHours: readonly RankedMunicipality[];
  /** Nulo nos dados anteriores a ele. */
  readonly hourProfile: HourProfile | null;
}
