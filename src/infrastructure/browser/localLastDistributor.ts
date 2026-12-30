import type { LastDistributorStore } from '../../application/ports/lastDistributor.ts';
import { attemptStorage } from './safeStorage.ts';

const KEY = 'luzometro:distribuidora';

/** A última distribuidora aberta em "Estou sem luz", no `localStorage`: só o código dela. */
export function createLocalLastDistributor(storage: () => Storage): LastDistributorStore {
  return {
    load: () => attemptStorage(storage, (store) => store.getItem(KEY), null),
    save: (code) => { attemptStorage(storage, (store) => { store.setItem(KEY, code); }, undefined); },
  };
}
