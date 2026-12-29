import { formatDate } from '../../domain/format/dates.ts';
import { SUN_TAX_HASH } from '../../domain/rules/addresses.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';
import {
  RIGHTS_DISCLAIMER, RIGHTS_LEAD, RIGHTS_OTHER, RIGHTS_OTHER_SOURCE, RIGHTS_TITLE, RIGHTS_TO_SUN_TAX,
} from '../../domain/rules/rights/texts.ts';
import { RIGHT_TOPICS } from '../../domain/rules/rights/topics.ts';
import { AccordionItem } from '../components/AccordionItem.tsx';
import { SourceLinks } from '../components/SourceLinks.tsx';
import { Note, Paragraph } from '../components/text.tsx';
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
      eyebrow="Direitos e regras"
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
        <a href={SUN_TAX_HASH} className="inline-block justify-self-start py-[0.55rem] font-bold">
          {RIGHTS_TO_SUN_TAX}
        </a>
        <Note>{RIGHTS_OTHER}</Note>
        <SourceLinks sources={[RIGHTS_OTHER_SOURCE]} />
      </div>
    </OutageSection>
  );
}
