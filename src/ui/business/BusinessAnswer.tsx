import type { RefObject } from 'react';
import { keepUnits } from '../../domain/format/text.ts';
import type { BusinessAnswer as Answer } from '../../domain/rules/business/answer.ts';
import { Note } from '../components/text.tsx';

// Equilibrada, a quebra de linha não separa o número da unidade: "Cerca de" em cima, "2 horas" embaixo.
const VALUE = 'block font-title font-bold text-balance [font-variant-numeric:lining-nums]';

interface Props {
  readonly answer: Answer;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
}

/** O resultado: quanto de reserva basta, em destaque, e o que o tempo sem luz representa. */
export function BusinessAnswer({ answer, headingRef }: Props) {
  const { reserve, reserveNote, cards, total, schedule, basis } = answer;
  return (
    <div className="grid gap-3">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className={reserve === null ? 'text-rot font-bold' : 'rounded-card bg-data p-[min(1.25rem,5vw)] text-rot leading-snug font-bold text-white'}
      >
        {reserve === null ? schedule : (
          <>
            <strong className={`${VALUE} text-[clamp(2.25rem,1.75rem+2.5vw,3.25rem)] leading-[1.1]`}>{reserve.value}</strong>{' '}
            {reserve.text}
          </>
        )}
      </h2>
      {reserveNote !== null && <Note>{reserveNote}</Note>}
      <ul className="flex flex-wrap gap-3">
        {cards.map(({ value, text }) => (
          <li key={text} className="min-w-0 flex-[1_1_9.5rem] rounded-card border-2 border-data bg-paper p-[min(1rem,4vw)] text-rot leading-snug">
            <strong className={`${VALUE} text-[clamp(1.375rem,1.2rem+0.8vw,1.625rem)] leading-[1.2]`}>{value}</strong>{' '}
            {keepUnits(text)}
          </li>
        ))}
      </ul>
      {total !== null && <p className="text-rot font-bold">{keepUnits(total)}</p>}
      <Note>{reserve === null ? basis : `${schedule} ${basis}`}</Note>
    </div>
  );
}
