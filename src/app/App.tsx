import { useEffect } from 'react';
import { useTooltip } from '../ui/components/Tooltip.tsx';
import { Footer } from '../ui/layout/Footer.tsx';
import { SkipLink } from '../ui/layout/SkipLink.tsx';
import { HomePage } from '../ui/pages/HomePage.tsx';
import { PlacePage } from '../ui/pages/PlacePage.tsx';
import { useHashRoute } from './routing/useHashRoute.ts';

/** Rotas por hash (`#busca`, `#m=<código>&tela=<id>`), como na v1. */
export function App() {
  const { route, fromHashChange, navigationId } = useHashRoute();
  const tooltip = useTooltip();

  // A dica flutuante não sobrevive à troca de página.
  useEffect(() => {
    tooltip.hide();
  }, [navigationId, tooltip]);

  return (
    <>
      <SkipLink />
      {route.kind === 'home' ? (
        <HomePage
          errorMessage={null}
          focusSearch={route.focusSearch}
          moveFocus={fromHashChange}
          navigationId={navigationId}
        />
      ) : (
        <PlacePage code={route.code} screen={route.screen} moveFocus={fromHashChange} navigationId={navigationId} />
      )}
      <Footer />
    </>
  );
}
