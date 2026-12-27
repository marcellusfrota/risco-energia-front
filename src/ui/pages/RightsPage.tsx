import { formatDate } from '../../domain/format/dates.ts';
import { INDEPENDENCE } from '../../domain/rules/independence.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';
import {
  RIGHTS_DISCLAIMER, RIGHTS_LEAD, RIGHTS_OTHER, RIGHTS_OTHER_SOURCE, RIGHTS_TITLE,
} from '../../domain/rules/rights/texts.ts';
import { RIGHT_TOPICS } from '../../domain/rules/rights/topics.ts';
import { AccordionItem } from '../components/AccordionItem.tsx';
import { SourceLinks } from '../components/SourceLinks.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { GO_HOME } from '../layout/topBarActions.ts';
import { OutageSection } from '../outage/OutageSection.tsx';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Regras da ANEEL ligadas à falta de luz (`#direitos`). Não usa a API. */
export function RightsPage({ moveFocus, navigationId }: Props) {
  return (
    <OutageSection
      title={RIGHTS_TITLE}
      documentTitle={RIGHTS_TITLE}
      barTitle="Seus direitos"
      eyebrow="Direitos e regras"
      action={GO_HOME}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <Paragraph>{RIGHTS_LEAD}</Paragraph>
      <Note>{RIGHTS_DISCLAIMER}</Note>
      <div>
        <h2 className="sr-only">Assuntos</h2>
        {RIGHT_TOPICS.map((topic) => (
          <AccordionItem key={topic.id} question={topic.title}>
            {topic.text.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <SourceLinks sources={topic.sources} />
            <Note>{`Conferido em ${formatDate(topic.checkedOn)}.`}</Note>
          </AccordionItem>
        ))}
      </div>
      <div className="grid gap-3">
        <a href={outageHash()} className="inline-block justify-self-start py-[0.55rem] font-bold">
          Está sem luz? Veja como avisar a distribuidora
        </a>
        <Note>{RIGHTS_OTHER}</Note>
        <SourceLinks sources={[RIGHTS_OTHER_SOURCE]} />
        <Note>{INDEPENDENCE}</Note>
      </div>
    </OutageSection>
  );
}
