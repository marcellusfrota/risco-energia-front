import { type RefObject, type SubmitEvent, useMemo, useState } from 'react';
import { citiesIn, findCity, type SearchCity } from '../../domain/rules/citySearch.ts';
import { Icon } from '../components/Icon.tsx';
import { CitySuggestions, optionId } from './CitySuggestions.tsx';
import { useCityCombobox } from './useCityCombobox.ts';

const EMPTY = 'Digite o nome de uma cidade.';
const NOT_FOUND = 'Não achamos essa cidade. Escolha um nome da lista.';
const LIST_ID = 'lista-cidades';

interface Props {
  readonly label: string;
  /** Cidades de todos os estados com dados, já em ordem alfabética. */
  readonly cities: readonly SearchCity[];
  /**
   * Estado marcado no seletor: a lista sugere só as cidades dele, e ele decide entre cidades de mesmo
   * nome. Nulo quando não há seletor: a lista sugere todas.
   */
  readonly preferredState: string | null;
  readonly initialError: string | null;
  readonly inputRef: RefObject<HTMLInputElement | null>;
  readonly onPick: (city: SearchCity) => void;
}

/** Busca da cidade pelo nome, com ou sem acento, com sugestões das cidades do estado marcado. */
export function CitySearch({ label, cities, preferredState, initialError, inputRef, onPick }: Props) {
  const [error, setError] = useState(initialError);
  const options = useMemo(() => citiesIn(cities, preferredState), [cities, preferredState]);
  const pick = (city: SearchCity) => {
    setError(null);
    onPick(city);
  };
  const combo = useCityCombobox(options, pick);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = findCity(cities, combo.query, preferredState);
    if (!found) {
      setError(combo.query.trim() ? NOT_FOUND : EMPTY);
      inputRef.current?.focus();
      return;
    }
    pick(found);
  };

  return (
    <form role="search" action="#" onSubmit={onSubmit}>
      <label htmlFor="campo-cidade" className="mb-2 block text-rot font-bold">
        {label}
      </label>
      <div className="relative">
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink bg-white py-[0.35rem] pr-[0.35rem] pl-4 focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-data">
          <Icon name="buscar" className="size-[1.4rem] text-ink-2" />
          {/* `w-0`: sem ele, a largura própria do campo (maior no Safari) empurra a página em telas estreitas.
              `basis`: com a letra aumentada, o botão desce antes de o campo ficar sem espaço. */}
          <input
            ref={inputRef}
            id="campo-cidade"
            name="cidade"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={combo.suggestions.length > 0}
            aria-controls={LIST_ID}
            aria-activedescendant={combo.active >= 0 ? optionId(LIST_ID, combo.active) : undefined}
            value={combo.query}
            onChange={(event) => { combo.type(event.target.value); }}
            onKeyDown={combo.onKeyDown}
            onBlur={combo.close}
            autoComplete="off"
            enterKeyHint="go"
            spellCheck={false}
            placeholder="Nome da cidade"
            aria-describedby="busca-ajuda busca-erro"
            aria-invalid={error ? true : undefined}
            className="min-h-12 w-0 min-w-0 grow basis-[7.5rem] border-0 bg-transparent text-txt text-ink placeholder:text-ink-2 focus:outline-none"
          />
          <button
            type="submit"
            className="ml-auto min-h-12 cursor-pointer rounded-[0.7rem] bg-data px-[1.4rem] font-bold text-white hover:bg-data-dark"
          >
            Ver
          </button>
        </div>
        <CitySuggestions id={LIST_ID} suggestions={combo.suggestions} active={combo.active} onPick={combo.pick} />
      </div>
      <p id="busca-ajuda" className="mt-2 text-note text-ink-2">
        Digite o nome e escolha na lista.
      </p>
      <p id="busca-erro" hidden={!error} className="mt-2 border-l-4 border-sun pl-3 text-note font-bold">
        {error}
      </p>
    </form>
  );
}
