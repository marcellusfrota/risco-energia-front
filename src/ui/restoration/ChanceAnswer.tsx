import { useEffect, useRef, useState } from 'react';
import { outageAnswer } from '../../domain/rules/restoration/answer.ts';
import type { Since } from '../../domain/rules/restoration/since.ts';
import { chancesText, LONG_OUTAGE, sinceText, warnAgain } from '../../domain/rules/restoration/texts.ts';
import { TEXT_BUTTON } from '../components/formStyles.ts';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { Note } from '../components/text.tsx';
import { ChanceCards } from './ChanceCards.tsx';
import type { CityChance } from './useCityChance.ts';

interface Props {
  readonly chance: CityChance;
  readonly since: Since;
  readonly now: Date;
  readonly distributor: string;
  readonly changeText: string;
  readonly onChange: () => void;
}

const LONG = { kind: 'long' } as const;

/** A resposta. Recebe o foco e é lida uma vez, ao aparecer: a cada minuto ela muda, mas ninguém é interrompido. */
export function ChanceAnswer({ chance, since, now, distributor, changeText, onChange }: Props) {
  const announce = useAnnounce();
  const statementRef = useRef<HTMLParagraphElement>(null);
  const answer = since.kind === 'before' ? LONG : outageAnswer(chance.curve, since.start, now);
  const [spoken] = useState(() => (answer.kind === 'chances' ? chancesText(answer.cards) : ''));

  useEffect(() => {
    statementRef.current?.focus();
    announce(spoken);
    return () => { announce(''); };
  }, [announce, spoken]);

  const change = <button type="button" onClick={onChange} className={TEXT_BUTTON}>{changeText}</button>;
  if (since.kind === 'before' || answer.kind === 'long') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <div className="grid min-w-0 flex-[1_1_20rem] gap-1">
          <p ref={statementRef} tabIndex={-1} className="text-rot font-bold">{LONG_OUTAGE}</p>
          <p>{warnAgain(distributor)}</p>
        </div>
        {change}
      </div>
    );
  }
  return (
    <div className="grid gap-x-8 gap-y-4 @min-[36rem]:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] @min-[36rem]:gap-y-2">
      <p ref={statementRef} tabIndex={-1} className="text-rot font-bold @min-[36rem]:self-end">{sinceText(since.start, now)}</p>
      <div className="min-w-0 @min-[36rem]:col-start-2 @min-[36rem]:row-span-2 @min-[36rem]:row-start-1">
        <ChanceCards cards={answer.cards} />
      </div>
      <div className="grid content-start gap-1">
        <Note>{chance.basis}</Note>
        {change}
      </div>
    </div>
  );
}
