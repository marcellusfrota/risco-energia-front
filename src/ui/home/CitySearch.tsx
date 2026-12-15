import { type RefObject, type SubmitEvent, useMemo, useState } from 'react';
import { compareNames, normalizeName } from '../../domain/format/text.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { Icon } from '../components/Icon.tsx';

const EMPTY = 'Digite o nome de uma cidade.';
const NOT_FOUND = 'Não achamos essa cidade. Escolha um nome da lista.';

interface Props {
  readonly municipalities: readonly MunicipalitySummary[];
  readonly initialError: string | null;
  readonly inputRef: RefObject<HTMLInputElement | null>;
}

/** Busca da cidade pelo nome, com ou sem acento, escolhendo na lista (datalist). */
export function CitySearch({ municipalities, initialError, inputRef }: Props) {
  const [error, setError] = useState(initialError);
  const byName = useMemo(
    () => new Map(municipalities.map((m) => [normalizeName(m.name), m])),
    [municipalities],
  );
  const sorted = useMemo(
    () => [...municipalities].sort((a, b) => compareNames(a.name, b.name)),
    [municipalities],
  );

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = inputRef.current?.value ?? '';
    const found = byName.get(normalizeName(value));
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
        {sorted.map((m) => (
          <option key={m.code} value={m.name} />
        ))}
      </datalist>
    </form>
  );
}
