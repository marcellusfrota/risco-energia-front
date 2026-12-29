import { describe, expect, it, vi } from 'vitest';
import { createLocalSolarDraft } from './localSolarDraft.ts';

/** Guarda em memória com a mesma interface do navegador. */
function memoryStorage(initial: Record<string, string> = {}): Storage {
  const data = new Map(Object.entries(initial));
  return {
    get length() { return data.size; },
    clear: () => { data.clear(); },
    getItem: (key) => data.get(key) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (key) => { data.delete(key); },
    setItem: (key, value) => { data.set(key, value); },
  };
}

describe('lista da calculadora guardada no aparelho', () => {
  it('guarda, devolve e apaga', () => {
    const store = createLocalSolarDraft(() => memory);
    const memory = memoryStorage();
    expect(store.load()).toBeNull();
    store.save({ version: 1, items: [] });
    expect(store.load()).toEqual({ version: 1, items: [] });
    store.clear();
    expect(store.load()).toBeNull();
  });

  it('texto estragado vira nada', () => {
    const memory = memoryStorage();
    const store = createLocalSolarDraft(() => memory);
    store.save('x');
    const key = memory.key(0) ?? '';
    memory.setItem(key, '{"version":');
    expect(store.load()).toBeNull();
  });

  it('navegador que proíbe guardar, ou sem espaço, não derruba a página', () => {
    const forbidden = createLocalSolarDraft(() => { throw new Error('SecurityError'); });
    expect(forbidden.load()).toBeNull();
    expect(() => { forbidden.save({}); forbidden.clear(); }).not.toThrow();
    const full = memoryStorage();
    vi.spyOn(full, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
    expect(() => { createLocalSolarDraft(() => full).save({}); }).not.toThrow();
  });
});
