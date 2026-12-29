import type { SolarDraftStore } from '../../application/ports/solarDraft.ts';

const KEY = 'luzometro:calculadora-solar';

/**
 * A lista da calculadora no `localStorage`. O navegador pode proibir o acesso (levanta erro só de ler
 * `window.localStorage`), estar sem espaço ou ter um texto estragado: em todos os casos, segue sem a lista.
 */
export function createLocalSolarDraft(storage: () => Storage): SolarDraftStore {
  function attempt<T>(action: (store: Storage) => T, fallback: T): T {
    try {
      return action(storage());
    } catch {
      return fallback;
    }
  }
  return {
    load: () =>
      attempt<unknown>((store) => {
        const text = store.getItem(KEY);
        return text === null ? null : JSON.parse(text);
      }, null),
    save: (draft) => { attempt((store) => { store.setItem(KEY, JSON.stringify(draft)); }, undefined); },
    clear: () => { attempt((store) => { store.removeItem(KEY); }, undefined); },
  };
}
