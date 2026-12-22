import type { DistributorPage } from '../../../domain/models/distributorPage.ts';
import type { StateSummary } from '../../../domain/models/states.ts';

/** Dados das telas de uma distribuidora: a página dela e o estado em que ela atua. */
export interface DistributorData {
  readonly state: StateSummary;
  readonly page: DistributorPage;
}
