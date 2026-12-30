import type { SolarDraftStore } from '../../application/ports/solarDraft.ts';
import { attemptStorage } from './safeStorage.ts';

const KEY = 'luzometro:calculadora-solar';

/** A lista da calculadora no `localStorage`; sem ele, segue sem a lista. */
export function createLocalSolarDraft(storage: () => Storage): SolarDraftStore {
  return {
    load: () =>
      attemptStorage<unknown>(storage, (store) => {
        const text = store.getItem(KEY);
        return text === null ? null : JSON.parse(text);
      }, null),
    save: (draft) => { attemptStorage(storage, (store) => { store.setItem(KEY, JSON.stringify(draft)); }, undefined); },
    clear: () => { attemptStorage(storage, (store) => { store.removeItem(KEY); }, undefined); },
  };
}
