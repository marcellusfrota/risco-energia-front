import { type SyntheticEvent, useId, useRef, useState } from 'react';
import { findCity, NO_CITY, type SearchCity, searchLabel, UNKNOWN_CITY } from '../../domain/rules/citySearch.ts';
import { SEE_REPORT } from '../../domain/rules/report/texts.ts';
import { ERROR, SOLID_BUTTON } from '../components/formStyles.ts';
import { Icon } from '../components/Icon.tsx';
import { CityField } from '../home/CityField.tsx';
import { useCityCombobox } from '../home/useCityCombobox.ts';

interface Props {
  readonly cities: readonly SearchCity[];
  /** O código do endereço; nulo na escolha. */
  readonly code: string | null;
  /** A pessoa mexeu no campo: a folha na tela já não é a que ela quer. */
  readonly onEdit: () => void;
  readonly onAsk: (city: SearchCity) => void;
}

/** O que o campo mostra para o código do endereço: a cidade ou, se ele não existe, o aviso. */
function fieldOf(cities: readonly SearchCity[], code: string | null) {
  const city = cities.find((c) => c.code === code);
  return { text: city ? searchLabel(city) : '', error: code !== null && !city ? UNKNOWN_CITY : null };
}

/** A cidade e o botão, na mesma linha onde couber. */
export function ReportForm({ cities, code, onEdit, onAsk }: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const first = fieldOf(cities, code);
  const [error, setError] = useState(first.error);
  const [shown, setShown] = useState(code);
  const edited = () => {
    setError(null);
    onEdit();
  };
  const combo = useCityCombobox(cities, edited, { initial: first.text });
  // O endereço mudou (o pedido desta página, voltar ou avançar no navegador): o campo acompanha, sem perder o foco.
  if (shown !== code) {
    setShown(code);
    setError(first.error);
    combo.write(first.text);
  }

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    const city = findCity(cities, combo.query, null);
    if (city === null) {
      combo.close();
      onEdit();
      setError(combo.query.trim() === '' ? NO_CITY : UNKNOWN_CITY);
      inputRef.current?.focus();
      return;
    }
    // O nome completo, com a sigla: há cidades de mesmo nome em estados diferentes.
    combo.write(searchLabel(city));
    setError(null);
    onAsk(city);
  };

  const errorId = `${id}-aviso`;
  return (
    <form noValidate onSubmit={submit} className="grid gap-x-3 gap-y-4 @min-[26rem]:grid-cols-[minmax(0,1fr)_auto]">
      <CityField
        id={`${id}-cidade`}
        combo={{ ...combo, type: (text) => { edited(); combo.type(text); } }}
        inputRef={inputRef}
        errorId={error === null ? null : errorId}
        className="min-w-0"
      />
      <button type="submit" className={`${SOLID_BUTTON} inline-flex min-w-0 items-center justify-center gap-2 self-end`}>
        <Icon name="relatorio" className="size-[1.2em]" />
        {SEE_REPORT}
      </button>
      {error !== null && <p id={errorId} role="alert" className={`${ERROR} col-span-full`}>{error}</p>}
    </form>
  );
}
