import type { Meta } from '../../models/meta.ts';
import type { Municipality } from '../../models/municipality.ts';

/** Uma das duas cidades, com o que vale para o estado dela. */
export interface CitySide {
  readonly city: Municipality;
  readonly meta: Meta;
}
