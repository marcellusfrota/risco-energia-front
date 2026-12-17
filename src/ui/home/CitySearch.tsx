import { type RefObject, type SubmitEvent, useState } from 'react';
import { placeHash } from '../../domain/rules/addresses.ts';
import { citiesIn, findCity, type SearchCity } from '../../domain/rules/citySearch.ts';
import { Icon } from '../components/Icon.tsx';

const EMPTY = 'Digite o nome de uma cidade.';
const NOT_FOUND = 'Não achamos essa cidade. Escolha um nome da lista.';

interface Props {
  /** Cidades de todos os estados com dados, já em ordem alfabética. */
  readonly cities: readonly SearchCity[];
  /** Estado marcado no seletor: a lista mostra só as cidades dele, e ele decide entre cidades de mesmo nome. */
  readonly preferredState: string;
  readonly initialError: string | null;
  readonly inputRef: RefObject<HTMLInputElement | null>;
}

/** Busca da cidade pelo nome, com ou sem acento, escolhendo na lista das cidades do estado marcado. */
export function CitySearch({ cities, preferredState, initialError, inputRef }: Props) {
  const [error, setError] = useState(initialError);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = inputRef.current?.value ?? '';
    const found = findCity(cities, value, preferredState);
    if (!found) {
      setError(value.trim() ? NOT_FOUND : EMPTY);
      inputRef.current?.focus();
      return;
    }
    window.location.hash = placeHash(found.code);
  };

  return (
    <form role="search" action="#" onSubmit={onSubmit}>
      <label htmlFor="campo-cidade" className="mb-2 block text-rot font-bold">
        Escolha sua cidade ou veja o histórico do estado
      </label>
      <div className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-white py-[0.35rem] pr-[0.35rem] pl-4 focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-data">
        <Icon name="buscar" className="size-[1.4rem] text-ink-2" />
        <input
          ref={inputRef}
          id="campo-cidade"
          name="cidade"
          type="search"
          list="lista-cidades"
          autoComplete="off"
          enterKeyHint="go"
          spellCheck={false}
          placeholder="Digite o nome da cidade"
          aria-describedby="busca-ajuda busca-erro"
          aria-invalid={error ? true : undefined}
          className="min-h-12 min-w-0 flex-1 border-0 bg-transparent text-txt text-ink placeholder:text-ink-2 focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-12 cursor-pointer rounded-[0.7rem] bg-data px-[1.4rem] font-bold text-white hover:bg-data-dark"
        >
          Ver
        </button>
      </div>
      <p id="busca-ajuda" className="mt-2 text-note text-ink-2">
        Digite o nome e escolha na lista.
      </p>
      <p id="busca-erro" hidden={!error} className="mt-2 border-l-4 border-sun pl-3 text-note font-bold">
        {error}
      </p>
      <datalist id="lista-cidades">
        {citiesIn(cities, preferredState).map((c) => (
          <option key={c.code} value={c.name} />
        ))}
      </datalist>
    </form>
  );
}
