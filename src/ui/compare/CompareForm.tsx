import { type SyntheticEvent, useId, useRef, useState } from 'react';
import { type SearchCity, searchLabel } from '../../domain/rules/citySearch.ts';
import { type AddressChoice, type CityPair, type CompareField, readChoice } from '../../domain/rules/compare/choice.ts';
import { COMPARE, SECOND_CITY } from '../../domain/rules/compare/texts.ts';
import { ERROR, SOLID_BUTTON } from '../components/formStyles.ts';
import { Icon } from '../components/Icon.tsx';
import { CityField } from '../home/CityField.tsx';
import { useCityCombobox } from '../home/useCityCombobox.ts';

interface Props {
  readonly cities: readonly SearchCity[];
  /** Os códigos do endereço: quando mudam, os campos acompanham. */
  readonly codes: readonly [first: string | null, second: string | null];
  /** O que o endereço põe nos campos e o aviso dele. */
  readonly address: AddressChoice;
  /** A pessoa mexeu num campo: o resultado na tela já não é o que ela quer. */
  readonly onEdit: () => void;
  readonly onAsk: (pair: CityPair) => void;
}

/** As duas cidades e o botão, na mesma linha onde couber. */
export function CompareForm({ cities, codes, address, onEdit, onAsk }: Props) {
  const id = useId();
  const asked = codes.join();
  const firstRef = useRef<HTMLInputElement>(null);
  const secondRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState(address.error);
  const [shown, setShown] = useState(asked);
  const edited = () => {
    setError(null);
    onEdit();
  };
  const first = useCityCombobox(cities, edited, { initial: address.typed.first });
  const second = useCityCombobox(cities, edited, { initial: address.typed.second });
  // O endereço mudou (o pedido desta página, voltar ou avançar no navegador): os campos acompanham, sem perder o foco.
  // Vale o endereço, e não a lista: dados novos não apagam o que a pessoa está digitando.
  if (shown !== asked) {
    setShown(asked);
    setError(address.error);
    first.write(address.typed.first);
    second.write(address.typed.second);
  }

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    const choice = readChoice(cities, first.query, second.query);
    if (choice.kind === 'error') {
      first.close();
      second.close();
      onEdit();
      setError({ field: choice.field, message: choice.message });
      (choice.field === 'first' ? firstRef : secondRef).current?.focus();
      return;
    }
    // O nome completo, com a sigla: há cidades de mesmo nome em estados diferentes.
    first.write(searchLabel(choice.first));
    second.write(searchLabel(choice.second));
    setError(null);
    onAsk(choice);
  };

  const errorId = `${id}-aviso`;
  const errorIdOf = (field: CompareField) => (error?.field === field ? errorId : null);
  const typing = (combo: typeof first) => ({ ...combo, type: (text: string) => { edited(); combo.type(text); } });
  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid gap-x-3 gap-y-4 @min-[28rem]:grid-cols-2 @min-[40rem]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
    >
      <CityField id={`${id}-cidade`} combo={typing(first)} inputRef={firstRef} errorId={errorIdOf('first')} className="min-w-0" />
      <CityField
        id={`${id}-outra`}
        label={SECOND_CITY}
        combo={typing(second)}
        inputRef={secondRef}
        errorId={errorIdOf('second')}
        className="min-w-0"
      />
      <button
        type="submit"
        className={`${SOLID_BUTTON} inline-flex min-w-0 items-center justify-center gap-2 self-end @min-[28rem]:col-span-full @min-[40rem]:col-span-1`}
      >
        <Icon name="comparar" className="size-[1.2em]" />
        {COMPARE}
      </button>
      {error !== null && <p id={errorId} role="alert" className={`${ERROR} col-span-full`}>{error.message}</p>}
    </form>
  );
}
