import type { RefObject } from 'react';
import type { OutageDay } from '../../domain/rules/restoration/clock.ts';
import { shownDay, type SinceInput } from '../../domain/rules/restoration/since.ts';
import { DAY_LABEL, DAYS, TIME_LABEL } from '../../domain/rules/restoration/texts.ts';
import { FIELD } from '../components/formStyles.ts';

interface Props {
  readonly id: string;
  readonly now: Date;
  readonly input: SinceInput;
  readonly onInput: (input: SinceInput) => void;
  readonly timeRef: RefObject<HTMLInputElement | null>;
  /** `id` do aviso, quando ele é do horário. */
  readonly errorId: string | null;
}

/** A hora em que a luz caiu e o dia. */
export function SinceFields({ id, now, input, onInput, timeRef, errorId }: Props) {
  return (
    <>
      <div className="grid min-w-0 content-end gap-1">
        <label htmlFor={`${id}-hora`} className="text-rot font-bold">{TIME_LABEL}</label>
        <input
          ref={timeRef}
          id={`${id}-hora`}
          type="time"
          value={input.time}
          onChange={(event) => { onInput({ ...input, time: event.target.value }); }}
          aria-invalid={errorId === null ? undefined : true}
          aria-describedby={errorId ?? undefined}
          className={`${FIELD} w-full`}
        />
      </div>
      <div className="grid min-w-0 content-end gap-1">
        <label htmlFor={`${id}-dia`} className="text-rot font-bold">{DAY_LABEL}</label>
        <select
          id={`${id}-dia`}
          value={shownDay(input, now)}
          onChange={(event) => { onInput({ ...input, day: event.target.value as OutageDay }); }}
          className={`${FIELD} w-full`}
        >
          {DAYS.map((day) => (
            <option key={day.id} value={day.id}>{day.name}</option>
          ))}
        </select>
      </div>
    </>
  );
}
