import { useEffect, useState } from 'react';
import { parseHash, type Route } from '../../domain/rules/addresses.ts';

export interface HashRouteState {
  readonly route: Route;
  /** Verdadeiro depois de uma navegação (o foco muda); falso na primeira carga da página. */
  readonly fromHashChange: boolean;
  /** Cresce a cada navegação: efeitos de foco e rolagem dependem dele. */
  readonly navigationId: number;
}

export function useHashRoute(): HashRouteState {
  const [state, setState] = useState<HashRouteState>(() => ({
    route: parseHash(window.location.hash),
    fromHashChange: false,
    navigationId: 0,
  }));
  useEffect(() => {
    const onHashChange = () => {
      setState((previous) => ({
        route: parseHash(window.location.hash),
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
