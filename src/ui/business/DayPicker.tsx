import type { RefObject } from 'react';
import type { Day } from '../../domain/rules/business/schedule.ts';
import { DAY_BOXES, SCHEDULE_FIELDS } from '../../domain/rules/business/texts.ts';
import { CHOICE_INPUT } from '../components/formStyles.ts';

interface Props {
  readonly days: readonly Day[];
  readonly onDays: (days: readonly Day[]) => void;
  readonly firstRef: RefObject<HTMLInputElement | null>;
  /** `id` do aviso, quando nenhum dia foi marcado. */
  readonly errorId: string | null;
  readonly className: string;
}

/** Os sete dias, um a um, para quem não abre num dos conjuntos prontos. */
export function DayPicker({ days, onDays, firstRef, errorId, className }: Props) {
  return (
    <fieldset aria-describedby={errorId ?? undefined} className={`min-w-0 ${className}`}>
      <legend className="text-rot font-bold">{SCHEDULE_FIELDS.customDays}</legend>
      <div className="flex flex-wrap gap-x-4">
        {DAY_BOXES.map(({ day, short, name }) => (
          <label key={day} className="flex min-h-12 cursor-pointer items-center gap-2 text-rot">
            <input
              ref={day === 0 ? firstRef : undefined}
              type="checkbox"
              aria-label={name}
              checked={days.includes(day)}
              onChange={(event) => { onDays(event.target.checked ? [...days, day] : days.filter((d) => d !== day)); }}
              className={CHOICE_INPUT}
            />
            {short}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
