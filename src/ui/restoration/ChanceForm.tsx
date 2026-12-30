import { type SyntheticEvent, useEffect, useId, useRef, useState } from 'react';
import { findCity, type SearchCity } from '../../domain/rules/citySearch.ts';
import { readSince, type Since, type SinceInput } from '../../domain/rules/restoration/since.ts';
import { LOADING_CHANCE, NO_CITY, notServed, SEE_CHANCE } from '../../domain/rules/restoration/texts.ts';
import { ERROR, SOLID_BUTTON } from '../components/formStyles.ts';
import { Icon } from '../components/Icon.tsx';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { useCityCombobox } from '../home/useCityCombobox.ts';
import { ChanceCityField } from './ChanceCityField.tsx';
import { SinceFields } from './SinceFields.tsx';
import type { ChanceBase } from './useChanceBase.ts';

interface Props {
  readonly base: ChanceBase;
  readonly distributor: string;
  /** A cidade que já vem preenchida. */
  readonly city: SearchCity | null;
  /** Escolhida na lista: os dados dela já podem ir chegando. */
  readonly onCity: (city: SearchCity) => void;
  readonly input: SinceInput;
  readonly onInput: (input: SinceInput) => void;
  readonly now: Date;
  /** Depois de "Mudar cidade ou horário", o foco vai para o primeiro campo. */
  readonly moveFocus: boolean;
  readonly loading: boolean;
  /** Os dados da cidade não chegaram. */
  readonly failure: string | null;
  readonly onEdit: () => void;
  readonly onAnswer: (city: SearchCity, since: Since) => void;
}

interface FieldError {
  readonly field: 'city' | 'time';
  readonly message: string;
}

// Uma linha só quando cabe; depois, duas colunas e, no celular com a letra aumentada, uma.
const GRID = 'grid gap-x-3 gap-y-4 @min-[17rem]:grid-cols-2 @min-[38rem]:items-end';
const WITH_CITY = `${GRID} @min-[38rem]:grid-cols-[minmax(0,1fr)_9.75rem_8.5rem_auto]`;
const WITHOUT_CITY = `${GRID} @min-[38rem]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]`;
/** O que ocupa a linha inteira nas duas colunas do celular. */
const WIDE = 'min-w-0 @min-[17rem]:col-span-2 @min-[38rem]:col-span-1';

/** Cidade e desde que horas. O dia se marca sozinho pelo horário, até a pessoa escolher outro. */
export function ChanceForm({
  base, distributor, city, onCity, input, onInput, now, moveFocus, loading, failure, onEdit, onAnswer,
}: Props) {
  const id = useId();
  const announce = useAnnounce();
  const cityRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<FieldError | null>(null);
  const edited = () => {
    setError(null);
    onEdit();
  };
  const combo = useCityCombobox(base.cities, onCity, { initial: city?.name ?? '', labelOf: (c) => c.name });
  const fields = { city: cityRef, time: timeRef } as const;

  useEffect(() => {
    if (moveFocus) (cityRef.current ?? timeRef.current)?.focus();
  }, [moveFocus]);

  useEffect(() => {
    if (loading) announce(LOADING_CHANCE);
  }, [loading, announce]);

  const refuse = (field: FieldError['field'], text: string) => {
    setError({ field, message: text });
    fields[field].current?.focus();
  };
  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    combo.close();
    const chosen = base.onlyCity ?? findCity(base.cities, combo.query, null);
    if (chosen === null) {
      refuse('city', combo.query.trim() === '' ? NO_CITY : notServed(distributor));
      return;
    }
    const since = readSince(input, now);
    if (since.kind === 'error') refuse('time', since.message);
    else onAnswer(chosen, since);
  };

  const message = error?.message ?? failure;
  const describedBy = `${id}-aviso`;
  return (
    <form noValidate onSubmit={submit} className={base.onlyCity === null ? WITH_CITY : WITHOUT_CITY}>
      {base.onlyCity === null && (
        <ChanceCityField
          id={`${id}-cidade`}
          combo={{ ...combo, type: (text) => { edited(); combo.type(text); } }}
          inputRef={cityRef}
          errorId={error?.field === 'city' ? describedBy : null}
          className={WIDE}
        />
      )}
      <SinceFields
        id={id}
        now={now}
        input={input}
        onInput={(next) => { edited(); onInput(next); }}
        timeRef={timeRef}
        errorId={error?.field === 'time' ? describedBy : null}
      />
      <button type="submit" className={`${SOLID_BUTTON} ${WIDE} inline-flex items-center justify-center gap-2`}>
        <Icon name="lampada" className="size-[1.2em]" />
        {SEE_CHANCE}
      </button>
      {message !== null && <p id={describedBy} role="alert" className={`${ERROR} col-span-full`}>{message}</p>}
      {message === null && loading && <p className="col-span-full text-note">{LOADING_CHANCE}</p>}
    </form>
  );
}
