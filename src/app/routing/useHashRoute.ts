import { useEffect, useState } from 'react';
import { isAnchorPage, isSamePage, namedPage, parseHash, type PageAnchor, type Route } from '../../domain/rules/addresses.ts';

export interface HashRouteState {
  readonly route: Route;
  /** Verdadeiro depois de uma navegação (o foco muda); falso na primeira carga da página. */
  readonly fromHashChange: boolean;
  /** Cresce a cada navegação: efeitos de foco e rolagem dependem dele. */
  readonly navigationId: number;
}

/** A página estática em que o site abriu (`<html data-lugar>` e afins); nula na página inicial. */
function pageAnchor(): PageAnchor | null {
  const { lugar, distribuidora, distribuidoras, semLuz, pagina } = document.documentElement.dataset;
  if (lugar) return { kind: 'place', code: lugar };
  if (distribuidora) return { kind: 'distributor', slug: distribuidora };
  // `data-distribuidoras=""` é a lista de todas, e `data-sem-luz=""`, a página de escolha: o valor vazio também conta.
  if (distribuidoras !== undefined) return { kind: 'distributors', state: distribuidoras === '' ? null : distribuidoras };
  if (semLuz !== undefined) return { kind: 'outage', slug: semLuz === '' ? null : semLuz };
  return namedPage(pagina);
}

/**
 * O caminho acompanha a página mostrada: volta para `/` ao sair da página estática e perde o `#` que só a repete
 * (`/direitos#direitos` vira `/direitos`).
 */
function tidyAddress(route: Route, anchor: PageAnchor | null): void {
  const { pathname, search, hash } = window.location;
  if (pathname === '/') return;
  if (!isSamePage(route, anchor)) window.history.replaceState(null, '', `/${hash}`);
  else if (hash !== '' && isAnchorPage(route, anchor)) window.history.replaceState(null, '', `${pathname}${search}`);
}

/** A página estática do caminho atual; nula em `/`, mesmo que o site tenha aberto numa delas. */
function currentAnchor(): PageAnchor | null {
  return window.location.pathname === '/' ? null : pageAnchor();
}

/** A rota do endereço atual. */
function readRoute(): Route {
  const anchor = currentAnchor();
  const route = parseHash(window.location.hash, anchor);
  tidyAddress(route, anchor);
  return route;
}

/**
 * O clique é num link para a página que já está aberta? Com o mesmo `#`, o endereço não muda e o navegador não
 * avisa; na página estática, sem `#`, mudaria e voltaria (`tidyAddress`), deixando uma entrada repetida no histórico.
 */
function repeatsAddress(event: MouseEvent): boolean {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return false;
  const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
  if (link === null) return false;
  const href = link.getAttribute('href') ?? '';
  const { hash } = window.location;
  if (href === hash) return true;
  const anchor = currentAnchor();
  return hash === '' && isAnchorPage(parseHash(href, anchor), anchor);
}

/**
 * Rota atual. Na página estática de um lugar ou de uma distribuidora, a primeira carga sem `#`
 * abre essa página; ao navegar para outra página ou para o início, o caminho volta para `/`
 * (o endereço não fica `/cidade/fortaleza` mostrando outra cidade). Voltar no navegador até o
 * endereço da página estática mostra essa página de novo. Um link para a página já aberta conta como
 * navegação: volta ao topo e ao título.
 */
export function useHashRoute(): HashRouteState {
  const [state, setState] = useState<HashRouteState>(() => ({
    route: parseHash(window.location.hash, pageAnchor()),
    fromHashChange: false,
    navigationId: 0,
  }));
  useEffect(() => {
    readRoute(); // Só arruma o endereço do link aberto; a rota dele já está no estado.
    let path = window.location.pathname;
    const sync = () => {
      const route = readRoute();
      path = window.location.pathname;
      setState((previous) => ({
        route,
        fromHashChange: true,
        navigationId: previous.navigationId + 1,
      }));
    };
    // Voltar ou avançar entre `/` e o endereço da página estática muda o caminho, e aí o Chrome só
    // dispara popstate, sem hashchange.
    const onPopState = () => {
      if (window.location.pathname !== path) sync();
    };
    const onClick = (event: MouseEvent) => {
      if (!repeatsAddress(event)) return;
      event.preventDefault();
      sync();
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', onPopState);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('click', onClick);
    };
  }, []);
  return state;
}
