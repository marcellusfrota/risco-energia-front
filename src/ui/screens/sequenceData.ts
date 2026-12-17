import type { Meta } from '../../domain/models/meta.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import type { Place } from '../../domain/models/place.ts';
import type { Showcase } from '../../domain/models/showcase.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';

/** Tudo o que as telas de um lugar mostram. `place` é o estado ou um município. */
export interface SequenceData {
  readonly meta: Meta;
  readonly state: StateOverview;
  /** Cidades do estado com ficha própria. */
  readonly municipalities: readonly MunicipalitySummary[];
  /** Cidades do estado sem ficha própria, com o motivo. */
  readonly withoutSheet: readonly CityWithoutSheet[];
  readonly place: Place;
  readonly showcase: Showcase;
}
