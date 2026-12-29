import { PROJECT_LEAD, PROJECT_SECTIONS, PROJECT_TITLE } from '../../domain/rules/project/project.ts';
import { Paragraph } from '../components/text.tsx';
import { TextSections } from '../components/TextSections.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** O que é o projeto e quem faz (`#sobre`). Não usa a API. */
export function ProjectPage({ moveFocus, navigationId }: Props) {
  return (
    <OutageSection
      title={PROJECT_TITLE}
      documentTitle={PROJECT_TITLE}
      eyebrow="Luzômetro"
      icon="lampada"
      current="project"
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      {/* No celular o recuo não cresce com a letra: em 200%, o cartão alargaria a página. */}
      <div className="grid min-w-0 gap-6 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere sm:p-8">
        <Paragraph>{PROJECT_LEAD}</Paragraph>
        <TextSections sections={PROJECT_SECTIONS} />
      </div>
    </OutageSection>
  );
}
