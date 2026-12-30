/**
 * Usa o `localStorage` sem deixar o erro dele derrubar a página. O navegador pode proibir o acesso (levanta erro só de
 * ler `window.localStorage`), estar sem espaço ou ter um texto estragado: em todos os casos, vale `fallback`.
 */
export function attemptStorage<T>(storage: () => Storage, action: (store: Storage) => T, fallback: T): T {
  try {
    return action(storage());
  } catch {
    return fallback;
  }
}
