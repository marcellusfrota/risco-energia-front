import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { SolarDraftStore } from '../../application/ports/solarDraft.ts';
import { SolarDraftProvider } from '../../application/SolarDraftContext.tsx';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { applianceTypes } from '../../test/fixtures-solar.ts';
import { useSolarDraft } from './useSolarDraft.ts';

function setup(saved: unknown) {
  const store = { load: vi.fn(() => saved), save: vi.fn(), clear: vi.fn() } satisfies SolarDraftStore;
  const wrapper = ({ children }: { children: ReactNode }) => <SolarDraftProvider store={store}>{children}</SolarDraftProvider>;
  return { store, ...renderHook(() => useSolarDraft(applianceTypes), { wrapper }) };
}

describe('lista da pessoa na página', () => {
  it('abre com a casa comum e não guarda nada antes da primeira mudança', () => {
    const { store, result } = setup(null);
    expect(result.current.items).toHaveLength(10);
    expect(store.save).not.toHaveBeenCalled();
  });

  it('guarda cada mudança', () => {
    const { store, result } = setup(null);
    act(() => { result.current.dispatch({ type: 'remove', id: 'ferro' }); });
    expect(result.current.items).toHaveLength(9);
    expect(store.save).toHaveBeenLastCalledWith(result.current.draft);
  });

  it('volta com a lista guardada; a estragada vira a casa comum', () => {
    expect(setup({ ...EMPTY_DRAFT, city: '2304400', items: [] }).result.current).toMatchObject({ items: [], draft: { city: '2304400' } });
    expect(setup({ version: 9 }).result.current.items).toHaveLength(10);
  });
});
