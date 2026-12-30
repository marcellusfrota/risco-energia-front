import { NOT_FOUND } from '../../domain/rules/notFound.ts';
import { LinkRow } from '../components/LinkRow.tsx';
import { PageLink } from '../components/PageLink.tsx';
import { Paragraph } from '../components/text.tsx';
import { OutageButton } from '../outage/OutageButton.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Endereço que não existe (`404.html`). Não usa a API. */
export function NotFoundPage({ moveFocus, navigationId }: Props) {
  return (
    <OutageSection
      title={NOT_FOUND.title}
      documentTitle={NOT_FOUND.documentTitle}
      eyebrow="Endereço não encontrado"
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <Paragraph>{NOT_FOUND.text}</Paragraph>
      <LinkRow>
        <PageLink href={NOT_FOUND.search.href}>{NOT_FOUND.search.text}</PageLink>
        <OutageButton />
      </LinkRow>
    </OutageSection>
  );
}
