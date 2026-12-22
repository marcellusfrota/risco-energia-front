import { useEffect, type ReactNode } from 'react';
import { useTooltip } from '../ui/components/Tooltip.tsx';
import { Footer } from '../ui/layout/Footer.tsx';
import { SkipLink } from '../ui/layout/SkipLink.tsx';
import { DistributorPage } from '../ui/pages/DistributorPage.tsx';
import { HomePage } from '../ui/pages/HomePage.tsx';
import { PlacePage } from '../ui/pages/PlacePage.tsx';
import { useHashRoute, type HashRouteState } from './routing/useHashRoute.ts';

/** A página de cada rota. */
function pageOf({ route, fromHashChange, navigationId }: HashRouteState): ReactNode {
  switch (route.kind) {
    case 'place':
      return <PlacePage code={route.code} screen={route.screen} moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'distributor':
      return (
        <DistributorPage slug={route.slug} screen={route.screen} moveFocus={fromHashChange} navigationId={navigationId} />
      );
    case 'home':
    case 'distributors':
      return (
        <HomePage
          errorMessage={null}
          focusSearch={route.kind === 'home' && route.focusSearch}
          moveFocus={fromHashChange}
          navigationId={navigationId}
        />
      );
    default:
      return route satisfies never;
  }
}

/** Rotas por hash (`#busca`, `#m=<código>&tela=<id>`, `#d=<slug>&tela=<id>`), como na v1. */
export function App() {
  const routeState = useHashRoute();
  const { navigationId } = routeState;
  const tooltip = useTooltip();

  // A dica flutuante não sobrevive à troca de página.
  useEffect(() => {
    tooltip.hide();
  }, [navigationId, tooltip]);

  return (
    <>
      <SkipLink />
      {pageOf(routeState)}
      <Footer />
    </>
  );
}
