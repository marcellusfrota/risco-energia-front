import { useState } from 'react';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { cityGuides, type CityGuides } from '../../domain/rules/outage/cityGuides.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';
import {
  OUTAGE_LEAD, OUTAGE_NOTICE, OUTAGE_PAGE_TITLE, OUTAGE_SEARCH, OUTAGE_TITLE, SAFETY,
} from '../../domain/rules/outage/texts.ts';
import { SourceLinks } from '../components/SourceLinks.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { CityAnswer } from '../outage/CityAnswer.tsx';
import { GuidesByState } from '../outage/GuidesByState.tsx';
import { useOutageCities, usePageDistributors } from '../outage/OutageEntry.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { RightsLink } from '../outage/RightsLink.tsx';
import { SafetyNotice } from '../outage/SafetyNotice.tsx';
import { CityLookup } from './CityLookup.tsx';
import { useSearchCities } from './useSearchCities.ts';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Escolha da distribuidora: pela cidade, com a API no ar, ou direto na lista, sempre. */
export function OutageChoice({ moveFocus, navigationId }: Props) {
  const [answer, setAnswer] = useState<CityGuides | null>(null);
  const search = useSearchCities();
  const { visitCity } = useOutageCities();
  // Quem veio trocar não pode voltar para a lembrada pelo menu.
  usePageDistributors([]);

  const pick = (city: SearchCity) => {
    // Na página da distribuidora, a cidade já vem preenchida.
    visitCity(city.code);
    const found = cityGuides(city);
    const [only] = found.guides;
    if (found.message === null && only) window.location.hash = outageHash(only.code);
    else setAnswer(found);
  };

  return (
    <OutageSection
      title={OUTAGE_TITLE}
      documentTitle={OUTAGE_PAGE_TITLE}
      current="outage"
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      {/* Com a letra em 200%, palavra comprida quebra em vez de alargar a página. */}
      <div className="grid grid-cols-1 gap-6 wrap-anywhere">
        <Paragraph>{OUTAGE_LEAD}</Paragraph>
        <CityLookup search={search} texts={OUTAGE_SEARCH} onPick={pick} />
        {answer === null ? <GuidesByState /> : <CityAnswer answer={answer} />}
        <SafetyNotice />
        <RightsLink />
        <Note>{OUTAGE_NOTICE}</Note>
        <SourceLinks sources={SAFETY.sources} />
      </div>
    </OutageSection>
  );
}
