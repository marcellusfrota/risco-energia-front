import { guideByCode } from './guides/index.ts';
import { outageHash } from './links.ts';

/**
 * Para onde vai o "Estou sem luz". `pageCodes` são as distribuidoras do lugar da página: com uma só, abre a dela; com
 * mais de uma, só a pessoa sabe qual é a sua. Numa página sem lugar (nulo), abre a última que ela abriu neste dispositivo.
 */
export function outageEntryHash(pageCodes: readonly string[] | null, last: string | null): string {
  const candidates = pageCodes ?? (last === null ? [] : [last]);
  const [only] = candidates;
  return candidates.length === 1 && only !== undefined && guideByCode(only) !== null ? outageHash(only) : outageHash();
}
