import { useEffect, useState } from 'react';
import { parseHash, type Route } from '../../domain/rules/addresses.ts';

export interface HashRouteState {
  readonly route: Route;
  /** Verdadeiro depois de uma navegação (o foco muda); falso na primeira carga da página. */
  readonly fromHashChange: boolean;
  /** Cresce a cada navegação: efeitos de foco e rolagem dependem dele. */
  readonly navigationId: number;
}

/** Código do lugar da página estática (`<html data-lugar>`); nulo na página inicial. */
function pageCode(): string | null {
  return document.documentElement.dataset.lugar ?? null;
}

/**
 * Rota atual. Na página estática de um lugar, a primeira carga sem `#` abre esse lugar; ao
 * navegar para outro lugar ou para o início, o caminho volta para `/` (o endereço não fica
 * `/cidade/fortaleza` mostrando outra cidade).
 */
export function useHashRoute(): HashRouteState {
  const [state, setState] = useState<HashRouteState>(() => ({
    route: parseHash(window.location.hash, pageCode()),
    fromHashChange: false,
    navigationId: 0,
  }));
  useEffect(() => {
    const onHashChange = () => {
      const route = parseHash(window.location.hash);
      const samePlace = route.kind === 'place' && route.code === pageCode();
      if (window.location.pathname !== '/' && !samePlace) {
        window.history.replaceState(null, '', `/${window.location.hash}`);
      }
      setState((previous) => ({
        route,
        fromHashChange: true,
        navigationId: previous.navigationId + 1,
      }));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);
  return state;
}
