import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { durationHash } from '../../domain/rules/duration/links.ts';
import { DURATION_BAR, DURATION_LEAD, DURATION_SEARCH, DURATION_TITLE } from '../../domain/rules/duration/texts.ts';
import { INDEPENDENCE } from '../../domain/rules/independence.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { OutageNow } from '../duration/OutageNow.tsx';
import { GO_HOME } from '../layout/topBarActions.ts';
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
      barTitle={DURATION_BAR}
      action={GO_HOME}
      moveFocus={moveFocus && errorMessage === null}
      navigationId={navigationId}
    >
      <Paragraph>{DURATION_LEAD}</Paragraph>
      <CityLookup search={search} texts={DURATION_SEARCH} initialError={errorMessage} onPick={openCity} />
      <OutageNow codes={[]} />
      <Note>{INDEPENDENCE}</Note>
    </OutageSection>
  );
}
