import type { OutageMemory, RememberedCode } from '../../application/ports/outageMemory.ts';
import { attemptStorage } from './safeStorage.ts';

function rememberedCode(storage: () => Storage, key: string): RememberedCode {
  return {
    load: () => attemptStorage(storage, (store) => store.getItem(key), null),
    save: (code) => { attemptStorage(storage, (store) => { store.setItem(key, code); }, undefined); },
  };
}

/** O que "Estou sem luz" lembra, no `localStorage`: só o código da distribuidora e o da cidade. */
export function createLocalOutageMemory(storage: () => Storage): OutageMemory {
  return {
    distributor: rememberedCode(storage, 'luzometro:distribuidora'),
    city: rememberedCode(storage, 'luzometro:cidade'),
  };
}
