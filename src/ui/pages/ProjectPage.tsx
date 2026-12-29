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
      <Paragraph>{PROJECT_LEAD}</Paragraph>
      <TextSections sections={PROJECT_SECTIONS} />
    </OutageSection>
  );
}
