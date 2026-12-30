import type { ReactNode } from 'react';
import type { OutageDuration } from '../../domain/models/duration.ts';
import type { Meta } from '../../domain/models/meta.ts';
import { SOLAR_HASH } from '../../domain/rules/addresses.ts';
import { durationHash } from '../../domain/rules/duration/links.ts';
import { periodNote, stateSentence } from '../../domain/rules/duration/phrases.ts';
import { resultPageTitle, resultTitle, TO_SOLAR } from '../../domain/rules/duration/texts.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { LinkRow } from '../components/LinkRow.tsx';
import { PageLink } from '../components/PageLink.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { changeCity } from '../layout/barPlace.ts';
import { usePageDistributors } from '../outage/OutageEntry.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { OutageNow } from './OutageNow.tsx';

export interface AnswerFocus {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

interface Props extends AnswerFocus {
  readonly meta: Meta;
  readonly city: { readonly code: string; readonly name: string };
  /** Distribuidoras da cidade (códigos). */
  readonly distributors: readonly string[];
  /** O número do estado, para comparar; nulo onde ele não existe ou repetiria o da cidade. */
  readonly stateDuration: OutageDuration | null;
  /** Se a página mostra algum número, o período dele aparece. */
  readonly hasNumbers: boolean;
  /** A ficha onde estão os outros números. */
  readonly sheet: { readonly href: string; readonly text: string };
  /** O número da cidade, ou por que ela não tem um. */
  readonly children: ReactNode;
}

/** O que a resposta de toda cidade tem em comum: título, o caminho de quem está sem luz, estado, período e as próximas páginas. */
export function DurationAnswer({
  meta, city, distributors, stateDuration, hasNumbers, sheet, children, moveFocus, navigationId,
}: Props) {
  usePageDistributors(distributors, city.code);
  return (
    <OutageSection
      title={resultTitle(city.name)}
      documentTitle={resultPageTitle(city.name, meta.state.abbreviation)}
      place={changeCity(city.name, durationHash())}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <OutageNow />
      {children}
      {stateDuration !== null && <Paragraph>{stateSentence(stateDuration, statePhrases(meta.state).in)}</Paragraph>}
      {hasNumbers && <Note>{periodNote(meta.sheet)}</Note>}
      <LinkRow>
        <PageLink href={sheet.href}>{sheet.text}</PageLink>
        <PageLink href={SOLAR_HASH}>{TO_SOLAR}</PageLink>
      </LinkRow>
    </OutageSection>
  );
}
