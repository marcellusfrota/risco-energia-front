import { useEffect, type ReactNode } from 'react';
import { CITY_HALLS, COMPANIES } from '../domain/rules/audience/audiences.ts';
import { useTooltip } from '../ui/components/Tooltip.tsx';
import { Footer } from '../ui/layout/Footer.tsx';
import { MenuStateProvider } from '../ui/layout/MenuState.tsx';
import { SkipLink } from '../ui/layout/SkipLink.tsx';
import { OutageEntryProvider } from '../ui/outage/OutageEntry.tsx';
import { AllDistributorsPage } from '../ui/pages/AllDistributorsPage.tsx';
import { AssistantPage } from '../ui/pages/AssistantPage.tsx';
import { AudiencePage } from '../ui/pages/AudiencePage.tsx';
import { BusinessPage } from '../ui/pages/BusinessPage.tsx';
import { ComparePage } from '../ui/pages/ComparePage.tsx';
import { DistributorPage } from '../ui/pages/DistributorPage.tsx';
import { DistributorsPage } from '../ui/pages/DistributorsPage.tsx';
import { DurationPage } from '../ui/pages/DurationPage.tsx';
import { HomePage } from '../ui/pages/HomePage.tsx';
import { NotFoundPage } from '../ui/pages/NotFoundPage.tsx';
import { OutagePage } from '../ui/pages/OutagePage.tsx';
import { PlacePage } from '../ui/pages/PlacePage.tsx';
import { PrivacyPage } from '../ui/pages/PrivacyPage.tsx';
import { ProjectPage } from '../ui/pages/ProjectPage.tsx';
import { ReportPage } from '../ui/pages/ReportPage.tsx';
import { RightsPage } from '../ui/pages/RightsPage.tsx';
import { SolarPage } from '../ui/pages/SolarPage.tsx';
import { SunTaxPage } from '../ui/pages/SunTaxPage.tsx';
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
    case 'distributors':
      return route.state === null ? (
        <AllDistributorsPage moveFocus={fromHashChange} navigationId={navigationId} />
      ) : (
        <DistributorsPage state={route.state} moveFocus={fromHashChange} navigationId={navigationId} />
      );
    case 'outage':
      return <OutagePage slug={route.slug} moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'duration':
      return <DurationPage code={route.code} moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'report':
      return <ReportPage code={route.code} moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'compare':
      return <ComparePage first={route.first} second={route.second} moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'rights':
      return <RightsPage moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'solar':
      return <SolarPage moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'sunTax':
      return <SunTaxPage moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'assistant':
      return <AssistantPage moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'companies':
      return <AudiencePage audience={COMPANIES} moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'cityHalls':
      return <AudiencePage audience={CITY_HALLS} moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'business':
      return <BusinessPage moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'project':
      return <ProjectPage moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'privacy':
      return <PrivacyPage moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'notFound':
      return <NotFoundPage moveFocus={fromHashChange} navigationId={navigationId} />;
    case 'home':
      return (
        <HomePage
          errorMessage={null}
          focusSearch={route.focusSearch}
          moveFocus={fromHashChange}
          navigationId={navigationId}
        />
      );
    default:
      return route satisfies never;
  }
}

/** Rotas por hash (`#busca`, `#m=<código>&tela=<id>`, `#d=<slug>&tela=<id>`, `#distribuidoras`, `#distribuidoras=<uf>`, `#sem-luz`, `#tempo-sem-luz`, `#cidade=<código>`, `#relatorio-do-municipio`, `#relatorio=<código>`, `#comparar-cidades`, `#comparar=<código>,<código>`, `#direitos`, `#calculadora-solar`, `#taxacao-do-sol`, `#mcp`, `#empresas`, `#prefeituras`, `#prepare-seu-negocio`, `#sobre`, `#privacidade`), como na v1. */
export function App() {
  const routeState = useHashRoute();
  const { navigationId } = routeState;
  const tooltip = useTooltip();

  // A dica flutuante não sobrevive à troca de página.
  useEffect(() => {
    tooltip.hide();
  }, [navigationId, tooltip]);

  return (
    <MenuStateProvider navigationId={navigationId}>
      <OutageEntryProvider>
        <SkipLink />
        {pageOf(routeState)}
        <Footer />
      </OutageEntryProvider>
    </MenuStateProvider>
  );
}
