import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { parseHash, placeHash } from '../../domain/rules/addresses.ts';
import { useHashRoute } from './useHashRoute.ts';

describe('endereços da v1', () => {
  it.each([
    ['', { kind: 'home', focusSearch: false }],
    ['#', { kind: 'home', focusSearch: false }],
    ['#busca', { kind: 'home', focusSearch: true }],
    ['#m=2304400', { kind: 'place', code: '2304400', screen: null }],
    ['#m=ce&tela=horas', { kind: 'place', code: 'ce', screen: 'horas' }],
    ['#m=2304400&tela=xyz', { kind: 'place', code: '2304400', screen: null }],
  ])('%s', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });

  it('monta o endereço de volta', () => {
    expect(placeHash('2304400')).toBe('#m=2304400');
    expect(placeHash('ce', 'causas')).toBe('#m=ce&tela=causas');
  });
});

describe('useHashRoute', () => {
  it('começa sem mudança de foco e acompanha o hashchange', () => {
    window.location.hash = '#m=ce';
    const { result } = renderHook(() => useHashRoute());
    expect(result.current).toEqual({ route: { kind: 'place', code: 'ce', screen: null }, fromHashChange: false, navigationId: 0 });
    act(() => {
      window.location.hash = '#busca';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current).toEqual({ route: { kind: 'home', focusSearch: true }, fromHashChange: true, navigationId: 1 });
  });
});
