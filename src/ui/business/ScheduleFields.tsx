import type { ReactNode, RefObject } from 'react';
import { type BusinessInput, type DaysId, withDays } from '../../domain/rules/business/input.ts';
import { closingHours } from '../../domain/rules/business/schedule.ts';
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
  readonly children: ReactNode;
}

const ALL_HOURS = Array.from({ length: 24 }, (_, hour) => hour);

function hourOptions(hours: readonly number[]) {
  return hours.map((hour) => <option key={hour} value={hour}>{`${hour}h`}</option>);
}

function LabeledSelect({ id, label, value, onPick, className, children }: SelectProps) {
  return (
    <div className={`grid min-w-0 content-end gap-1 ${className}`}>
      <label htmlFor={id} className="text-rot font-bold">{label}</label>
      <select id={id} value={value} onChange={(event) => { onPick(event.target.value); }} className={`${FIELD} w-full`}>
        {children}
      </select>
    </div>
  );
}

/** Quando o negócio abre: o mesmo horário em todos os dias escolhidos. */
export function ScheduleFields({ id, input, onInput, daysRef, daysErrorId }: Props) {
  const { sameDay, nextDay } = closingHours(input.opens);
  const custom = input.daysId === 'custom';
  return (
    <>
      <LabeledSelect
        id={`${id}-abre`}
        label={SCHEDULE_FIELDS.opens}
        value={input.opens}
        onPick={(hour) => { onInput({ ...input, opens: Number(hour) }); }}
        className="@min-[38rem]:col-span-2"
      >
        {hourOptions(ALL_HOURS)}
      </LabeledSelect>
      <LabeledSelect
        id={`${id}-fecha`}
        label={SCHEDULE_FIELDS.closes}
        value={input.closes}
        onPick={(hour) => { onInput({ ...input, closes: Number(hour) }); }}
        className="@min-[38rem]:col-span-3"
      >
        {hourOptions(sameDay)}
        {nextDay.length > 0 && <optgroup label={SCHEDULE_FIELDS.nextDay}>{hourOptions(nextDay)}</optgroup>}
        <option value={input.opens}>{SCHEDULE_FIELDS.neverCloses}</option>
      </LabeledSelect>
      <LabeledSelect
        id={`${id}-dias`}
        label={SCHEDULE_FIELDS.days}
        value={input.daysId}
        onPick={(daysId) => { onInput(withDays(input, daysId as DaysId)); }}
        className="@min-[17rem]:col-span-2 @min-[38rem]:col-span-4"
      >
        {DAYS_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
      </LabeledSelect>
      {custom && (
        <DayPicker
          days={input.customDays}
          onDays={(customDays) => { onInput({ ...input, customDays }); }}
          firstRef={daysRef}
          errorId={daysErrorId}
          className="@min-[17rem]:col-span-2 @min-[38rem]:order-last @min-[38rem]:col-span-12"
        />
      )}
    </>
  );
}
