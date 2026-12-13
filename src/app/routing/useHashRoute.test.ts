import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { parseHash, placeHash, placePath } from '../../domain/rules/addresses.ts';
import { slugify } from '../../domain/format/text.ts';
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

  it('na página estática, sem # (ou só com a tela), abre o lugar da página', () => {
    expect(parseHash('', '2304400')).toEqual({ kind: 'place', code: '2304400', screen: null });
    expect(parseHash('#tela=meses', '2304400')).toEqual({ kind: 'place', code: '2304400', screen: 'meses' });
    expect(parseHash('#m=ce', '2304400')).toEqual({ kind: 'place', code: 'ce', screen: null });
    expect(parseHash('#busca', '2304400')).toEqual({ kind: 'home', focusSearch: true });
    expect(parseHash('#inicio', '2304400')).toEqual({ kind: 'home', focusSearch: false });
  });

  it('endereço limpo de cada lugar: nome sem acento, minúsculo, com hífens', () => {
    expect(slugify('Juazeiro do Norte')).toBe('juazeiro-do-norte');
    expect(slugify('Itapajé')).toBe('itapaje');
    expect(slugify('Ceará')).toBe('ceara');
    expect(slugify("Olho d'Água")).toBe('olho-d-agua');
    expect(placePath('Santana do Acaraú')).toBe('/cidade/santana-do-acarau');
  });

  it('monta o endereço de volta', () => {
    expect(placeHash('2304400')).toBe('#m=2304400');
    expect(placeHash('ce', 'causas')).toBe('#m=ce&tela=causas');
  });
});

describe('useHashRoute', () => {
  it('na página estática, abre o lugar dela e volta o caminho para / ao sair dele', () => {
    document.documentElement.dataset.lugar = '2304400';
    window.history.replaceState(null, '', '/cidade/fortaleza');
    try {
      const { result } = renderHook(() => useHashRoute());
      expect(result.current.route).toEqual({ kind: 'place', code: '2304400', screen: null });
      act(() => {
        window.location.hash = '#m=2304400&tela=meses';
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(window.location.pathname).toBe('/cidade/fortaleza');
      act(() => {
        window.location.hash = '#m=ce';
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(window.location.pathname).toBe('/');
      expect(window.location.hash).toBe('#m=ce');
      expect(result.current.route).toEqual({ kind: 'place', code: 'ce', screen: null });
    } finally {
      delete document.documentElement.dataset.lugar;
      window.history.replaceState(null, '', '/');
    }
  });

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
