import { type SyntheticEvent, useEffect, useId, useRef, useState } from 'react';
import { type Since, type SinceInput, readSince, shownDay } from '../../domain/rules/restoration/since.ts';
import { DAY_LABEL, DAYS, NOW_TITLE, SEE_CHANCE, TIME_LABEL } from '../../domain/rules/restoration/texts.ts';
import { CHOICE, CHOICE_INPUT, ERROR, FIELD, SOLID_BUTTON } from '../components/formStyles.ts';

interface Props {
  readonly now: Date;
  readonly input: SinceInput;
  readonly onInput: (input: SinceInput) => void;
  /** Depois de "Mudar horário", o foco vai para o campo. */
  readonly moveFocus: boolean;
  readonly onAnswer: (since: Since) => void;
}

/** Desde que horas a pessoa está sem luz. O dia se marca sozinho pelo horário, até ela escolher outro. */
export function SinceForm({ now, input, onInput, moveFocus, onAnswer }: Props) {
  const id = useId();
  const timeRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const day = shownDay(input, now);

  useEffect(() => {
    if (moveFocus) timeRef.current?.focus();
  }, [moveFocus]);

  const change = (next: Partial<SinceInput>) => {
    setError(null);
    onInput({ ...input, ...next });
  };
  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    const since = readSince(input, now);
    if (since.kind !== 'error') {
      onAnswer(since);
      return;
    }
    setError(since.message);
    timeRef.current?.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      <h2 className="font-title text-[1.5rem] leading-[1.2] font-semibold">{NOW_TITLE}</h2>
      <div className="grid justify-items-start gap-1">
        <label htmlFor={id} className="text-rot font-bold">{TIME_LABEL}</label>
        <input
          ref={timeRef}
          id={id}
          type="time"
          value={input.time}
          onChange={(event) => { change({ time: event.target.value }); }}
          aria-invalid={error === null ? undefined : true}
          aria-describedby={error === null ? undefined : `${id}-erro`}
          className={`${FIELD} min-w-[min(8.5rem,100%)]`}
        />
        {error !== null && <p id={`${id}-erro`} role="alert" className={ERROR}>{error}</p>}
      </div>
      <fieldset>
        <legend className="sr-only">{DAY_LABEL}</legend>
        <div className="flex flex-wrap gap-x-6">
          {DAYS.map((option) => (
            <label key={option.id} className={CHOICE}>
              <input
                type="radio"
                name={`${id}-dia`}
                checked={option.id === day}
                onChange={() => { change({ day: option.id }); }}
                className={CHOICE_INPUT}
              />
              {option.name}
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" className={`${SOLID_BUTTON} justify-self-start`}>{SEE_CHANCE}</button>
    </form>
  );
}
