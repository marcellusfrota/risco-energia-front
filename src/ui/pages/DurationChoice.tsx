import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { durationHash } from '../../domain/rules/duration/links.ts';
import { DURATION_LEAD, DURATION_SEARCH, DURATION_TITLE } from '../../domain/rules/duration/texts.ts';
import { PICK_CITY } from '../../domain/rules/restoration/texts.ts';
import { Paragraph } from '../components/text.tsx';
import { OutageNow } from '../duration/OutageNow.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { CityLookup } from './CityLookup.tsx';
import { useSearchCities } from './useSearchCities.ts';

interface Props {
  /** Cidade desconhecida no endereço: a busca abre com o aviso e o foco. */
  readonly errorMessage: string | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

const openCity = (city: SearchCity) => {
  window.location.hash = durationHash(city.code);
};

/** Escolha da cidade para ver quanto tempo a luz demora para voltar. */
export function DurationChoice({ errorMessage, moveFocus, navigationId }: Props) {
  const search = useSearchCities();
  return (
    <OutageSection
      title={DURATION_TITLE}
      documentTitle={DURATION_TITLE}
      moveFocus={moveFocus && errorMessage === null}
      navigationId={navigationId}
    >
      <Paragraph>{DURATION_LEAD}</Paragraph>
      <CityLookup search={search} texts={DURATION_SEARCH} initialError={errorMessage} onPick={openCity} />
      <OutageNow text={PICK_CITY} codes={[]} />
    </OutageSection>
  );
}
