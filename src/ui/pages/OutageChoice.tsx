import { useState } from 'react';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { cityGuides, type CityGuides } from '../../domain/rules/outage/cityGuides.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';
import {
  BILL_HINT, OUTAGE_LEAD, OUTAGE_NOTICE, OUTAGE_PAGE_TITLE, OUTAGE_TITLE, SAFETY,
} from '../../domain/rules/outage/texts.ts';
import { SourceLinks } from '../components/SourceLinks.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import type { TopBarAction } from '../layout/TopBar.tsx';
import { CityAnswer } from '../outage/CityAnswer.tsx';
import { GuidesByState } from '../outage/GuidesByState.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { SafetyNotice } from '../outage/SafetyNotice.tsx';
import { CityGuideSearch } from './CityGuideSearch.tsx';
import { useSearchCities } from './useSearchCities.ts';

const HOME: TopBarAction = { href: '#inicio', text: 'Página inicial', icon: 'lampada' };

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Escolha da distribuidora: pela cidade, com a API no ar, ou direto na lista, sempre. */
export function OutageChoice({ moveFocus, navigationId }: Props) {
  const [answer, setAnswer] = useState<CityGuides | null>(null);
  const search = useSearchCities();

  const pick = (city: SearchCity) => {
    const found = cityGuides(city);
    const [only] = found.guides;
    if (found.message === null && only) window.location.hash = outageHash(only.code);
    else setAnswer(found);
  };

  return (
    <OutageSection
      title={OUTAGE_TITLE}
      documentTitle={OUTAGE_PAGE_TITLE}
      barTitle={OUTAGE_TITLE}
      action={HOME}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <Paragraph>{OUTAGE_LEAD}</Paragraph>
      <CityGuideSearch search={search} onPick={pick} />
      {answer === null ? <GuidesByState /> : <CityAnswer answer={answer} />}
      <Note>{BILL_HINT}</Note>
      <SafetyNotice />
      <Note>{OUTAGE_NOTICE}</Note>
      <SourceLinks sources={SAFETY.sources} />
    </OutageSection>
  );
}
