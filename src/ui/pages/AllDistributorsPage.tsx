import { distributorHash, distributorsHash } from '../../domain/rules/distributor/addresses.ts';
import {
  ALL_DISTRIBUTORS_LEAD, ALL_DISTRIBUTORS_PAGE_TITLE, ALL_DISTRIBUTORS_TITLE, stateListingText,
} from '../../domain/rules/distributor/list.ts';
import { guidesByState } from '../../domain/rules/outage/byState.ts';
import { DistributorLinks } from '../components/DistributorLinks.tsx';
import { Paragraph } from '../components/text.tsx';
import { GO_HOME } from '../layout/topBarActions.ts';
import { OutageSection } from '../outage/OutageSection.tsx';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Todas as distribuidoras, por estado (`#distribuidoras`). Não usa a API: a lista é a mesma dos guias. */
export function AllDistributorsPage({ moveFocus, navigationId }: Props) {
  return (
    <OutageSection
      title={ALL_DISTRIBUTORS_TITLE}
      documentTitle={ALL_DISTRIBUTORS_PAGE_TITLE}
      barTitle="Distribuidoras"
      eyebrow="Distribuidoras"
      icon="poste"
      action={GO_HOME}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <Paragraph>{ALL_DISTRIBUTORS_LEAD}</Paragraph>
      {guidesByState().map((state) => (
        <div key={state.code} className="grid">
          <h2 id={`distribuidoras-${state.code}`} className="text-note font-bold text-ink-2">
            {state.name}
          </h2>
          <DistributorLinks items={state.guides} hrefOf={distributorHash} labelledBy={`distribuidoras-${state.code}`} />
          {state.guides.length > 1 && (
            <a href={distributorsHash(state.code)} className="justify-self-start py-[0.55rem] text-note">
              {stateListingText(state)}
            </a>
          )}
        </div>
      ))}
    </OutageSection>
  );
}
