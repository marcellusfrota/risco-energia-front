import { formatDate } from '../../domain/format/dates.ts';
import {
  CONTACT_EMAIL, POLICY_CHANGES, POLICY_LEAD, POLICY_SECTIONS, POLICY_SINCE, POLICY_TITLE,
} from '../../domain/rules/privacy/policy.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { GO_HOME } from '../layout/topBarActions.ts';
import { OutageSection } from '../outage/OutageSection.tsx';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** O que o site e o conector registram (`#privacidade`). Não usa a API. */
export function PrivacyPage({ moveFocus, navigationId }: Props) {
  return (
    <OutageSection
      title={POLICY_TITLE}
      documentTitle={POLICY_TITLE}
      barTitle="Privacidade"
      eyebrow="Sobre o Luzômetro"
      action={GO_HOME}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <Paragraph>{POLICY_LEAD}</Paragraph>
      {POLICY_SECTIONS.map((section) => (
        <div key={section.title} className="grid gap-3">
          <h2 className="font-title text-[1.5rem] leading-[1.2] font-semibold">{section.title}</h2>
          {section.text.map((paragraph) => (
            <Paragraph key={paragraph}>{paragraph}</Paragraph>
          ))}
        </div>
      ))}
      <div className="grid gap-3">
        <a href={`mailto:${CONTACT_EMAIL}`} className="inline-block justify-self-start py-[0.55rem] font-bold wrap-anywhere">
          {CONTACT_EMAIL}
        </a>
        <Note>{`Em vigor desde ${formatDate(POLICY_SINCE)}. ${POLICY_CHANGES}`}</Note>
      </div>
    </OutageSection>
  );
}
