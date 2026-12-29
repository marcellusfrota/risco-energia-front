import { PROJECT_LEAD, PROJECT_SECTIONS, PROJECT_TITLE } from '../../domain/rules/project/project.ts';
import { TextLink } from '../components/TextLink.tsx';
import { Paragraph } from '../components/text.tsx';
import { GO_HOME } from '../layout/topBarActions.ts';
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
      barTitle={PROJECT_TITLE}
      eyebrow="Luzômetro"
      icon="lampada"
      action={GO_HOME}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <Paragraph>{PROJECT_LEAD}</Paragraph>
      {PROJECT_SECTIONS.map((section) => (
        <div key={section.title} className="grid gap-3">
          <h2 className="font-title text-[1.5rem] leading-[1.2] font-semibold">{section.title}</h2>
          {section.text.map((paragraph) => (
            <Paragraph key={paragraph}>{paragraph}</Paragraph>
          ))}
          {section.links && (
            <div className="grid">
              {section.links.map((link) => (
                <TextLink key={link.href} href={link.href}>
                  {link.text}
                </TextLink>
              ))}
            </div>
          )}
        </div>
      ))}
    </OutageSection>
  );
}
