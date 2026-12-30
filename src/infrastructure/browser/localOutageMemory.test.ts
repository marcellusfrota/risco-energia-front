import { describe, expect, it, vi } from 'vitest';
import { memoryStorage } from '../../test/memoryStorage.ts';
import { createLocalOutageMemory } from './localOutageMemory.ts';

describe('o que "Estou sem luz" guarda no aparelho', () => {
  it('só os dois códigos, cada um no seu lugar, trocados pelos mais novos', () => {
    const storage = memoryStorage();
    const { distributor, city } = createLocalOutageMemory(() => storage);
    expect([distributor.load(), city.load()]).toEqual([null, null]);
    distributor.save('enel_ce');
    distributor.save('enel_sp');
    city.save('3550308');
    expect([distributor.load(), city.load()]).toEqual(['enel_sp', '3550308']);
    expect(storage).toHaveLength(2);
  });

  it('navegador que proíbe guardar, ou sem espaço, não derruba a página', () => {
    const forbidden = createLocalOutageMemory(() => { throw new Error('SecurityError'); });
    expect(forbidden.city.load()).toBeNull();
    expect(() => { forbidden.distributor.save('enel_ce'); }).not.toThrow();
    const full = memoryStorage();
    vi.spyOn(full, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
    expect(() => { createLocalOutageMemory(() => full).city.save('2304400'); }).not.toThrow();
  });
});
