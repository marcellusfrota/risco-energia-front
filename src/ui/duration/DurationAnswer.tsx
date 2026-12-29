import type { ReactNode } from 'react';
import type { OutageDuration } from '../../domain/models/duration.ts';
import type { Meta } from '../../domain/models/meta.ts';
import { durationHash } from '../../domain/rules/duration/links.ts';
import { periodNote, stateSentence } from '../../domain/rules/duration/phrases.ts';
import { resultPageTitle, resultTitle } from '../../domain/rules/duration/texts.ts';
import { INDEPENDENCE } from '../../domain/rules/independence.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { changeCity } from '../layout/topBarActions.ts';
import { OutageSection } from '../outage/OutageSection.tsx';
import { OutageNow } from './OutageNow.tsx';

export interface AnswerFocus {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

interface Props extends AnswerFocus {
  readonly meta: Meta;
  readonly city: string;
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

/** O que a resposta de toda cidade tem em comum: título, estado, aviso, período e os próximos caminhos. */
export function DurationAnswer({
  meta, city, distributors, stateDuration, hasNumbers, sheet, children, moveFocus, navigationId,
}: Props) {
  return (
    <OutageSection
      title={resultTitle(city)}
      documentTitle={resultPageTitle(city, meta.state.abbreviation)}
      barTitle={city}
      action={changeCity(durationHash())}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      {children}
      {stateDuration !== null && <Paragraph>{stateSentence(stateDuration, statePhrases(meta.state).in)}</Paragraph>}
      <OutageNow codes={distributors} />
      {hasNumbers && <Note>{periodNote(meta.sheet)}</Note>}
      <div className="grid justify-items-start">
        <a href={sheet.href} className="inline-block py-[0.55rem] font-bold">{sheet.text}</a>
        <a href={durationHash()} className="inline-block py-[0.55rem] font-bold">Escolher outra cidade</a>
      </div>
      <Note>{INDEPENDENCE}</Note>
    </OutageSection>
  );
}
