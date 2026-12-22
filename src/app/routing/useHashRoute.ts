import { useEffect, useState } from 'react';
import { isSamePage, parseHash, type PageAnchor, type Route } from '../../domain/rules/addresses.ts';

export interface HashRouteState {
  readonly route: Route;
  /** Verdadeiro depois de uma navegação (o foco muda); falso na primeira carga da página. */
  readonly fromHashChange: boolean;
  /** Cresce a cada navegação: efeitos de foco e rolagem dependem dele. */
  readonly navigationId: number;
}

/** A página estática em que o site abriu (`<html data-lugar>` e afins); nula na página inicial. */
function pageAnchor(): PageAnchor | null {
  const { lugar, distribuidora, distribuidoras } = document.documentElement.dataset;
  if (lugar) return { kind: 'place', code: lugar };
  if (distribuidora) return { kind: 'distributor', slug: distribuidora };
  if (distribuidoras) return { kind: 'distributors', state: distribuidoras };
  return null;
}

/**
 * Rota atual. Na página estática de um lugar ou de uma distribuidora, a primeira carga sem `#`
 * abre essa página; ao navegar para outra página ou para o início, o caminho volta para `/`
 * (o endereço não fica `/cidade/fortaleza` mostrando outra cidade).
 */
export function useHashRoute(): HashRouteState {
  const [state, setState] = useState<HashRouteState>(() => ({
    route: parseHash(window.location.hash, pageAnchor()),
    fromHashChange: false,
    navigationId: 0,
  }));
  useEffect(() => {
    const onHashChange = () => {
      const route = parseHash(window.location.hash);
      if (window.location.pathname !== '/' && !isSamePage(route, pageAnchor())) {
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
