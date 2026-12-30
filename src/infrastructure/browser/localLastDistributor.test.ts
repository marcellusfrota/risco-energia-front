import { describe, expect, it, vi } from 'vitest';
import { memoryStorage } from '../../test/memoryStorage.ts';
import { createLocalLastDistributor } from './localLastDistributor.ts';

describe('última distribuidora aberta, guardada no aparelho', () => {
  it('guarda só o código e troca pelo mais novo', () => {
    const memory = memoryStorage();
    const store = createLocalLastDistributor(() => memory);
    expect(store.load()).toBeNull();
    store.save('enel_ce');
    store.save('enel_sp');
    expect(store.load()).toBe('enel_sp');
    expect(memory).toHaveLength(1);
  });

  it('navegador que proíbe guardar, ou sem espaço, não derruba a página', () => {
    const forbidden = createLocalLastDistributor(() => { throw new Error('SecurityError'); });
    expect(forbidden.load()).toBeNull();
    expect(() => { forbidden.save('enel_ce'); }).not.toThrow();
    const full = memoryStorage();
    vi.spyOn(full, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
    expect(() => { createLocalLastDistributor(() => full).save('enel_ce'); }).not.toThrow();
  });
});
