import type { ReactNode } from 'react';
import type { OutageDuration } from '../../domain/models/duration.ts';
import type { Meta } from '../../domain/models/meta.ts';
import { SOLAR_HASH } from '../../domain/rules/addresses.ts';
import { durationHash } from '../../domain/rules/duration/links.ts';
import { periodNote, stateSentence } from '../../domain/rules/duration/phrases.ts';
import { NOT_A_FORECAST, resultPageTitle, resultTitle, TO_SOLAR } from '../../domain/rules/duration/texts.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { changeCity } from '../layout/barPlace.ts';
import { usePageDistributors } from '../outage/OutageEntry.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { type Restoration, RestorationPanel } from '../restoration/RestorationPanel.tsx';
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
  /** A curva da cidade ou do estado; nula nos dados sem ela. */
  readonly restoration: Restoration | null;
  /** O número do estado, para comparar; nulo onde ele não existe ou repetiria o da cidade. */
  readonly stateDuration: OutageDuration | null;
  /** Se a página mostra algum número, o período dele aparece. */
  readonly hasNumbers: boolean;
  /** A ficha onde estão os outros números. */
  readonly sheet: { readonly href: string; readonly text: string };
  /** O número da cidade, ou por que ela não tem um. */
  readonly children: ReactNode;
}

/** O que a resposta de toda cidade tem em comum: título, a pergunta de quem está sem luz, estado, período e os próximos caminhos. */
export function DurationAnswer({
  meta, city, distributors, restoration, stateDuration, hasNumbers, sheet, children, moveFocus, navigationId,
}: Props) {
  usePageDistributors(distributors);
  return (
    <OutageSection
      title={resultTitle(city)}
      documentTitle={resultPageTitle(city, meta.state.abbreviation)}
      place={changeCity(city, durationHash())}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      {restoration !== null && <RestorationPanel codes={distributors} {...restoration} />}
      {children}
      {stateDuration !== null && <Paragraph>{stateSentence(stateDuration, statePhrases(meta.state).in)}</Paragraph>}
      {restoration === null && <OutageNow text={NOT_A_FORECAST} codes={distributors} />}
      {hasNumbers && <Note>{periodNote(meta.sheet)}</Note>}
      <div className="grid justify-items-start">
        <a href={sheet.href} className="inline-block py-[0.55rem] font-bold">{sheet.text}</a>
        <a href={SOLAR_HASH} className="inline-block py-[0.55rem] font-bold">{TO_SOLAR}</a>
      </div>
    </OutageSection>
  );
}
