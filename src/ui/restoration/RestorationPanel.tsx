import { useEffect, useRef, useState } from 'react';
import type { RestorationCurve } from '../../domain/models/restoration.ts';
import { outageAnswer } from '../../domain/rules/restoration/answer.ts';
import type { Since, SinceInput } from '../../domain/rules/restoration/since.ts';
import { CHANGE_TIME, chancesText, LONG_OUTAGE, NOW_TITLE, sinceText } from '../../domain/rules/restoration/texts.ts';
import { TEXT_BUTTON } from '../components/formStyles.ts';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { Note } from '../components/text.tsx';
import { ChanceCards } from './ChanceCards.tsx';
import { LongOutage } from './LongOutage.tsx';
import { SinceForm } from './SinceForm.tsx';
import { useNow } from './useNow.ts';
import { WarnLine } from './WarnLine.tsx';

export interface Restoration {
  readonly curve: RestorationCurve;
  /** De onde vem o número. */
  readonly basis: string;
}

interface Props extends Restoration {
  /** Distribuidoras da cidade (códigos). */
  readonly codes: readonly string[];
}

const LONG = { kind: 'long' } as const;

/** Para quem está sem luz agora: desde quando e, com isso, a chance de ela voltar. O horário não sai da página. */
export function RestorationPanel({ curve, basis, codes }: Props) {
  const now = useNow();
  const announce = useAnnounce();
  const statementRef = useRef<HTMLParagraphElement>(null);
  const [input, setInput] = useState<SinceInput>({ time: '', day: null });
  const [since, setSince] = useState<Since | null>(null);
  const [changing, setChanging] = useState(false);

  // Só quando a pessoa pede: a cada minuto a tela muda, mas ninguém é interrompido.
  useEffect(() => {
    if (since !== null) statementRef.current?.focus();
  }, [since]);

  const answerTo = (asked: Since) => (asked.kind === 'before' ? LONG : outageAnswer(curve, asked.start, now));
  const ask = (asked: Since) => {
    const answer = answerTo(asked);
    announce(answer.kind === 'chances' ? chancesText(answer.cards) : '');
    setSince(asked);
  };
  const change = () => {
    setChanging(true);
    setSince(null);
  };

  const answer = since === null ? null : answerTo(since);
  return (
    <section aria-label={NOW_TITLE} className="grid min-w-0 gap-4 rounded-card border-l-4 border-sun bg-white p-[min(1.25rem,5vw)] wrap-anywhere sm:p-6">
      {since === null || answer === null ? (
        <SinceForm now={now} input={input} onInput={setInput} moveFocus={changing} onAnswer={ask} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <p ref={statementRef} tabIndex={-1} className="text-rot font-bold">
              {since.kind === 'at' && answer.kind === 'chances' ? sinceText(since.start, now) : LONG_OUTAGE}
            </p>
            <button type="button" onClick={change} className={TEXT_BUTTON}>{CHANGE_TIME}</button>
          </div>
          {answer.kind === 'chances' ? <ChanceCards cards={answer.cards} /> : <LongOutage codes={codes} />}
          {answer.kind === 'chances' && <Note>{basis}</Note>}
        </>
      )}
      {answer?.kind !== 'long' && <WarnLine codes={codes} />}
    </section>
  );
}
