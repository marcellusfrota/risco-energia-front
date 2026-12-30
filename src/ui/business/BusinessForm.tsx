import { type SyntheticEvent, useId, useRef, useState } from 'react';
import type { Money } from '../../domain/rules/business/estimate.ts';
import { type BusinessField, type BusinessInput, FIRST_INPUT, readBusiness } from '../../domain/rules/business/input.ts';
import type { Schedule } from '../../domain/rules/business/schedule.ts';
import { CALCULATE, WRONG } from '../../domain/rules/business/texts.ts';
import { findCity, type SearchCity, UNKNOWN_CITY } from '../../domain/rules/citySearch.ts';
import { ERROR, SOLID_BUTTON } from '../components/formStyles.ts';
import { Icon } from '../components/Icon.tsx';
import { CityField } from '../home/CityField.tsx';
import { useCityCombobox } from '../home/useCityCombobox.ts';
import { MoneyFields } from './MoneyFields.tsx';
import { ScheduleFields } from './ScheduleFields.tsx';

/** O que a pessoa respondeu, já conferido. */
export interface BusinessQuestion {
  readonly city: SearchCity;
  readonly money: Money;
  readonly outageCost: number | null;
  readonly schedule: Schedule;
}

interface Props {
  readonly cities: readonly SearchCity[];
  /** Uma resposta mudou: o resultado na tela já não vale. */
  readonly onEdit: () => void;
  readonly onAsk: (question: BusinessQuestion) => void;
}

type Field = 'city' | BusinessField;

/** Cidade, dinheiro e horário. No computador, duas linhas; no celular, duas colunas e, com a letra aumentada, uma. */
export function BusinessForm({ cities, onEdit, onAsk }: Props) {
  const id = useId();
  const [input, setInput] = useState<BusinessInput>(FIRST_INPUT);
  const [error, setError] = useState<{ readonly field: Field; readonly message: string } | null>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const costRef = useRef<HTMLInputElement>(null);
  const daysRef = useRef<HTMLInputElement>(null);
  const fields = { city: cityRef, amount: amountRef, outageCost: costRef, days: daysRef } as const;
  const edited = () => {
    setError(null);
    onEdit();
  };
  const combo = useCityCombobox(cities, edited);
  const change = (next: BusinessInput) => {
    edited();
    setInput(next);
  };
  const refuse = (field: Field, message: string) => {
    setError({ field, message });
    fields[field].current?.focus();
  };

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    const city = findCity(cities, combo.query, null);
    if (city === null) {
      combo.close();
      refuse('city', combo.query.trim() === '' ? WRONG.city : UNKNOWN_CITY);
      return;
    }
    // O nome completo, com a sigla: há cidades de mesmo nome em estados diferentes.
    combo.pick(city);
    const reading = readBusiness(input);
    if (reading.kind === 'error') refuse(reading.field, reading.message);
    else onAsk({ city, money: reading.money, outageCost: reading.outageCost, schedule: reading.schedule });
  };

  const errorId = `${id}-aviso`;
  const errorIdOf = (field: Field) => (error?.field === field ? errorId : null);
  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid gap-x-3 gap-y-4 @min-[17rem]:grid-cols-2 @min-[38rem]:grid-cols-12"
    >
      <CityField
        id={`${id}-cidade`}
        combo={{ ...combo, type: (text) => { edited(); combo.type(text); } }}
        inputRef={cityRef}
        errorId={errorIdOf('city')}
        className="min-w-0 content-start @min-[17rem]:col-span-2 @min-[38rem]:col-span-4 @min-[38rem]:row-span-3 @min-[38rem]:grid-rows-subgrid"
      />
      <MoneyFields
        id={id}
        input={input}
        onInput={change}
        onTidy={setInput}
        amountRef={amountRef}
        costRef={costRef}
        errorIdOf={errorIdOf}
      />
      <ScheduleFields id={id} input={input} onInput={change} daysRef={daysRef} daysErrorId={errorIdOf('days')} />
      <button
        type="submit"
        className={`${SOLID_BUTTON} inline-flex min-w-0 items-center justify-center gap-2 self-end @min-[17rem]:col-span-2 @min-[38rem]:col-span-3`}
      >
        <Icon name="bateria" className="size-[1.2em]" />
        {CALCULATE}
      </button>
      {error !== null && <p id={errorId} role="alert" className={`${ERROR} order-last col-span-full`}>{error.message}</p>}
    </form>
  );
}
