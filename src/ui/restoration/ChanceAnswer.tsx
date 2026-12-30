import { useEffect, useRef, useState } from 'react';
import { outageAnswer } from '../../domain/rules/restoration/answer.ts';
import type { Since } from '../../domain/rules/restoration/since.ts';
import { chancesText, LONG_OUTAGE, sinceText, warnAgain } from '../../domain/rules/restoration/texts.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';
import { Icon } from '../components/Icon.tsx';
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
const TWO_COLUMNS = 'grid gap-x-8 gap-y-4 @min-[36rem]:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] @min-[36rem]:gap-y-2';
const WITH_BUTTON = 'grid gap-x-6 gap-y-2 @min-[36rem]:grid-cols-[minmax(0,1fr)_auto]';

/**
 * A resposta. Recebe o foco e é lida uma vez, ao aparecer: a cada minuto ela muda, mas ninguém é interrompido. Só a passagem
 * das 8 horas é dita, porque muda o que a pessoa deve fazer.
 */
export function ChanceAnswer({ chance, since, now, distributor, changeText, onChange }: Props) {
  const announce = useAnnounce();
  const statementRef = useRef<HTMLParagraphElement>(null);
  const answer = since.kind === 'before' ? LONG : outageAnswer(chance.curve, since.start, now);
  const [first] = useState(answer);
  const spoken = first.kind === 'long' ? '' : answer.kind === 'long' ? LONG_OUTAGE : chancesText(first.cards);

  useEffect(() => { statementRef.current?.focus(); }, []);
  useEffect(() => {
    announce(spoken);
    return () => { announce(''); };
  }, [announce, spoken]);

  const change = (
    <button type="button" onClick={onChange} className={`${OUTLINE_BUTTON} justify-self-start`}>
      <Icon name="lapis" className="size-5" />
      {changeText}
    </button>
  );
  const long = since.kind === 'before' || answer.kind === 'long';
  return (
    <div className={long ? WITH_BUTTON : TWO_COLUMNS}>
      {/* O mesmo parágrafo nas duas formas: o foco de quem está lendo não se perde quando passa das 8 horas. */}
      <p ref={statementRef} tabIndex={-1} className="text-rot font-bold @min-[36rem]:self-end">
        {long ? LONG_OUTAGE : sinceText(since.start, now)}
      </p>
      {long ? (
        <>
          <p>{warnAgain(distributor)}</p>
          <div className="@min-[36rem]:col-start-2 @min-[36rem]:row-span-2 @min-[36rem]:row-start-1 @min-[36rem]:self-center">{change}</div>
        </>
      ) : (
        <>
          <div className="min-w-0 @min-[36rem]:col-start-2 @min-[36rem]:row-span-2 @min-[36rem]:row-start-1">
            <ChanceCards cards={answer.cards} />
          </div>
          <div className="grid content-start gap-3">
            <Note>{chance.basis}</Note>
            {change}
          </div>
        </>
      )}
    </div>
  );
}
