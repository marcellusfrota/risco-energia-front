import { NOT_FOUND } from '../../domain/rules/notFound.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';
import { Icon } from '../components/Icon.tsx';
import { Paragraph } from '../components/text.tsx';
import { OutageButton } from '../home/OutageButton.tsx';
import { GO_HOME } from '../layout/topBarActions.ts';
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
      barTitle={NOT_FOUND.barTitle}
      eyebrow="Endereço não encontrado"
      action={GO_HOME}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <Paragraph>{NOT_FOUND.text}</Paragraph>
      <div className="flex flex-wrap gap-3">
        <a href={NOT_FOUND.search.href} className={OUTLINE_BUTTON}>
          <Icon name="buscar" className="size-[1.2em]" />
          {NOT_FOUND.search.text}
        </a>
        <OutageButton />
      </div>
    </OutageSection>
  );
}
