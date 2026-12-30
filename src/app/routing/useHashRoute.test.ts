import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { isSamePage, parseHash, placeHash, placePath } from '../../domain/rules/addresses.ts';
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
    expect(parseHash('', { kind: 'place', code: '2304400' })).toEqual({ kind: 'place', code: '2304400', screen: null });
    expect(parseHash('#tela=meses', { kind: 'place', code: '2304400' })).toEqual({ kind: 'place', code: '2304400', screen: 'meses' });
    expect(parseHash('#m=ce', { kind: 'place', code: '2304400' })).toEqual({ kind: 'place', code: 'ce', screen: null });
    expect(parseHash('#busca', { kind: 'place', code: '2304400' })).toEqual({ kind: 'home', focusSearch: true });
    expect(parseHash('#inicio', { kind: 'place', code: '2304400' })).toEqual({ kind: 'home', focusSearch: false });
  });

  it.each([
    ['#d=enel-sp', { kind: 'distributor', slug: 'enel-sp', screen: null }],
    ['#d=enel-sp&tela=anos', { kind: 'distributor', slug: 'enel-sp', screen: 'anos' }],
    ['#d=enel-sp&tela=horas', { kind: 'distributor', slug: 'enel-sp', screen: null }],
    ['#distribuidoras=sp', { kind: 'distributors', state: 'sp' }],
  ])('rotas das distribuidoras: %s', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });

  it('na página estática da distribuidora ou da listagem, o endereço sem # abre a página', () => {
    const anchor = { kind: 'distributor', slug: 'enel-ce' } as const;
    expect(parseHash('', anchor)).toEqual({ kind: 'distributor', slug: 'enel-ce', screen: null });
    expect(parseHash('#tela=dados', anchor)).toEqual({ kind: 'distributor', slug: 'enel-ce', screen: 'dados' });
    expect(parseHash('#tela=cidades', anchor)).toEqual({ kind: 'distributor', slug: 'enel-ce', screen: null });
    expect(parseHash('#tela=horas', anchor)).toEqual({ kind: 'distributor', slug: 'enel-ce', screen: null });
    expect(parseHash('', { kind: 'distributors', state: 'sp' })).toEqual({ kind: 'distributors', state: 'sp' });
    expect(parseHash('#m=ce', anchor)).toEqual({ kind: 'place', code: 'ce', screen: null });
  });

  it.each([
    ['#sem-luz', { kind: 'outage', slug: null }],
    ['#sem-luz=enel-ce', { kind: 'outage', slug: 'enel-ce' }],
  ])('rotas da falta de luz: %s', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });

  it('nas páginas estáticas da falta de luz, o endereço sem # abre a página', () => {
    expect(parseHash('', { kind: 'outage', slug: null })).toEqual({ kind: 'outage', slug: null });
    expect(parseHash('', { kind: 'outage', slug: 'enel-ce' })).toEqual({ kind: 'outage', slug: 'enel-ce' });
    expect(parseHash('#busca', { kind: 'outage', slug: null })).toEqual({ kind: 'home', focusSearch: true });
  });

  it.each([
    ['#tempo-sem-luz', { kind: 'duration', code: null }],
    ['#cidade=2304400', { kind: 'duration', code: '2304400' }],
    ['#cidade=', { kind: 'duration', code: null }],
  ])('rotas do tempo de volta da luz: %s', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });

  it('na página estática do tempo de volta, o endereço sem # abre a escolha; trocar de cidade não sai dela', () => {
    const anchor = { kind: 'duration', code: null } as const;
    expect(parseHash('', anchor)).toEqual(anchor);
    expect(isSamePage(parseHash('#cidade=2304400', anchor), anchor)).toBe(true);
    expect(parseHash('#busca', anchor)).toEqual({ kind: 'home', focusSearch: true });
  });

  it.each([
    ['#direitos', { kind: 'rights' }],
    ['#mcp', { kind: 'assistant' }],
    ['#privacidade', { kind: 'privacy' }],
    ['#empresas', { kind: 'companies' }],
    ['#prefeituras', { kind: 'cityHalls' }],
    ['#prepare-seu-negocio', { kind: 'business' }],
    ['#sobre', { kind: 'project' }],
    ['#distribuidoras', { kind: 'distributors', state: null }],
  ] as const)('página fixa: %s, também sem # na página estática dela', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
    expect(parseHash('', route)).toEqual(route);
    expect(parseHash('#busca', route)).toEqual({ kind: 'home', focusSearch: true });
    expect(isSamePage(route, route)).toBe(true);
    expect(isSamePage(route, { kind: 'outage', slug: null })).toBe(false);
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

  it('na página estática da distribuidora, sair dela volta o caminho para /', () => {
    document.documentElement.dataset.distribuidora = 'enel-ce';
    window.history.replaceState(null, '', '/distribuidora/enel-ce');
    try {
      const { result } = renderHook(() => useHashRoute());
      expect(result.current.route).toEqual({ kind: 'distributor', slug: 'enel-ce', screen: null });
      act(() => {
        window.location.hash = '#d=enel-ce&tela=anos';
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(window.location.pathname).toBe('/distribuidora/enel-ce');
      act(() => {
        window.location.hash = '#m=2304400';
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(window.location.pathname).toBe('/');
      expect(result.current.route).toEqual({ kind: 'place', code: '2304400', screen: null });
    } finally {
      delete document.documentElement.dataset.distribuidora;
      window.history.replaceState(null, '', '/');
    }
  });

  it.each([['', null], ['enel-ce', 'enel-ce']])('na página estática da falta de luz (%j), abre o guia dela', (value, slug) => {
    document.documentElement.dataset.semLuz = value;
    try {
      const { result } = renderHook(() => useHashRoute());
      expect(result.current.route).toEqual({ kind: 'outage', slug });
    } finally {
      delete document.documentElement.dataset.semLuz;
    }
  });

  it('na página estática do tempo de volta, escolher a cidade guarda o caminho', () => {
    document.documentElement.dataset.pagina = 'tempo-sem-luz';
    window.history.replaceState(null, '', '/tempo-sem-luz');
    const { result } = renderHook(() => useHashRoute());
    expect(result.current.route).toEqual({ kind: 'duration', code: null });
    act(() => {
      window.history.replaceState(null, '', '/tempo-sem-luz#cidade=2304400');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current.route).toEqual({ kind: 'duration', code: '2304400' });
    expect(window.location.pathname).toBe('/tempo-sem-luz');
    delete document.documentElement.dataset.pagina;
    window.history.replaceState(null, '', '/');
  });

  it('voltar no navegador até a página estática mostra essa página de novo, não o início', () => {
    document.documentElement.dataset.semLuz = '';
    window.history.replaceState(null, '', '/sem-luz');
    try {
      const { result } = renderHook(() => useHashRoute());
      act(() => {
        window.location.hash = '#sem-luz=enel-ce';
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(result.current.route).toEqual({ kind: 'outage', slug: 'enel-ce' });
      expect(window.location.pathname).toBe('/');
      act(() => {
        // Como o Chrome faz ao voltar quando o caminho muda: só popstate, sem hashchange.
        window.history.replaceState(null, '', '/sem-luz');
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
      expect(result.current.route).toEqual({ kind: 'outage', slug: null });
      expect(window.location.pathname).toBe('/sem-luz');
    } finally {
      delete document.documentElement.dataset.semLuz;
      window.history.replaceState(null, '', '/');
    }
  });

  it('popstate no mesmo caminho não conta como navegação: o hashchange já cuida dele', () => {
    const { result } = renderHook(() => useHashRoute());
    act(() => { window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(result.current.navigationId).toBe(0);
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
