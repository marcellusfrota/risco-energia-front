import type { Audience } from '../../domain/rules/audience/audiences.ts';
import { ReadyTools } from '../audience/ReadyTools.tsx';
import { UpcomingTools } from '../audience/UpcomingTools.tsx';
import type { IconName } from '../components/iconShapes.tsx';
import { Paragraph } from '../components/text.tsx';
import { TextSections } from '../components/TextSections.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';

interface Props {
  readonly audience: Audience;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

const ICONS: Readonly<Record<Audience['kind'], IconName>> = { companies: 'loja', cityHalls: 'prefeitura' };

/** A página de um público (`#empresas` e `#prefeituras`): o que vai ter e o que já existe. Não usa a API. */
export function AudiencePage({ audience, moveFocus, navigationId }: Props) {
  return (
    <OutageSection
      title={audience.title}
      documentTitle={audience.documentTitle}
      eyebrow={audience.name}
      icon={ICONS[audience.kind]}
      current={audience.kind}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      {audience.lead.map((paragraph) => (
        <Paragraph key={paragraph}>{paragraph}</Paragraph>
      ))}
      <ReadyTools tools={audience.ready} />
      {audience.upcoming.length > 0 && <UpcomingTools tools={audience.upcoming} />}
      <TextSections sections={audience.sections} />
    </OutageSection>
  );
}
