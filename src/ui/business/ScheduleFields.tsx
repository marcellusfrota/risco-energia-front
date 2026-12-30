import type { ReactNode, RefObject } from 'react';
import { type BusinessInput, type DaysId, withDays, withOpens } from '../../domain/rules/business/input.ts';
import { closingHours, HOURS, nextDayText } from '../../domain/rules/business/schedule.ts';
import { DAYS_OPTIONS, SCHEDULE_FIELDS } from '../../domain/rules/business/texts.ts';
import { FIELD } from '../components/formStyles.ts';
import { DayPicker } from './DayPicker.tsx';

interface Props {
  readonly id: string;
  readonly input: BusinessInput;
  readonly onInput: (input: BusinessInput) => void;
  readonly daysRef: RefObject<HTMLInputElement | null>;
  readonly daysErrorId: string | null;
}

interface SelectProps {
  readonly id: string;
  readonly label: string;
  readonly value: string | number;
  readonly onPick: (value: string) => void;
  readonly className: string;
  readonly disabled?: boolean;
  /** `id` de um texto lido junto com a resposta. */
  readonly describedBy?: string | undefined;
  readonly children: ReactNode;
}

/** No seletor, quem não fecha. */
const NEVER = 'never';
const ALL_HOURS = Array.from({ length: HOURS }, (_, hour) => hour);

function hourOptions(hours: readonly number[]) {
  return hours.map((hour) => <option key={hour} value={hour}>{`${hour}h`}</option>);
}

function LabeledSelect({ id, label, value, onPick, className, disabled = false, describedBy, children }: SelectProps) {
  return (
    <div className={`grid min-w-0 content-end gap-1 ${className}`}>
      <label htmlFor={id} className="text-rot font-bold">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => { onPick(event.target.value); }}
        disabled={disabled}
        aria-describedby={describedBy}
        className={`${FIELD} w-full`}
      >
        {children}
      </select>
    </div>
  );
}

/** Quando o negócio abre: o mesmo horário em todos os dias escolhidos. */
export function ScheduleFields({ id, input, onInput, daysRef, daysErrorId }: Props) {
  const { sameDay, nextDay } = closingHours(input.opens);
  const nextDayNote = input.closes === null ? null : nextDayText({ opens: input.opens, closes: input.closes });
  const noteId = `${id}-dia-seguinte`;
  return (
    <>
      <LabeledSelect
        id={`${id}-abre`}
        label={SCHEDULE_FIELDS.opens}
        value={input.opens}
        onPick={(hour) => { onInput(withOpens(input, Number(hour))); }}
        className="@min-[38rem]:col-span-2"
        disabled={input.closes === null}
      >
        {hourOptions(ALL_HOURS)}
      </LabeledSelect>
      <LabeledSelect
        id={`${id}-fecha`}
        label={SCHEDULE_FIELDS.closes}
        value={input.closes ?? NEVER}
        onPick={(hour) => { onInput({ ...input, closes: hour === NEVER ? null : Number(hour) }); }}
        className="@min-[38rem]:col-span-3"
        describedBy={nextDayNote === null ? undefined : noteId}
      >
        {hourOptions(sameDay)}
        {nextDay.length > 0 && <optgroup label={SCHEDULE_FIELDS.nextDay}>{hourOptions(nextDay)}</optgroup>}
        <option value={NEVER}>{SCHEDULE_FIELDS.neverCloses}</option>
      </LabeledSelect>
      {nextDayNote !== null && <p id={noteId} className="col-span-full text-note @min-[38rem]:order-last">{nextDayNote}</p>}
      <LabeledSelect
        id={`${id}-dias`}
        label={SCHEDULE_FIELDS.days}
        value={input.daysId}
        onPick={(daysId) => { onInput(withDays(input, daysId as DaysId)); }}
        className="@min-[17rem]:col-span-2 @min-[38rem]:col-span-4"
      >
        {DAYS_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
      </LabeledSelect>
      {input.daysId === 'custom' && (
        <DayPicker
          days={input.customDays}
          onDays={(customDays) => { onInput({ ...input, customDays }); }}
          firstRef={daysRef}
          errorId={daysErrorId}
          className="@min-[17rem]:col-span-2 @min-[38rem]:col-span-9"
        />
      )}
    </>
  );
}
