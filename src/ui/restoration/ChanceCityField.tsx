import type { RefObject } from 'react';
import { CITY_LABEL } from '../../domain/rules/restoration/texts.ts';
import { FIELD } from '../components/formStyles.ts';
import { CitySuggestions, optionId } from '../home/CitySuggestions.tsx';
import type { useCityCombobox } from '../home/useCityCombobox.ts';

interface Props {
  readonly id: string;
  readonly combo: ReturnType<typeof useCityCombobox>;
  readonly inputRef: RefObject<HTMLInputElement | null>;
  /** `id` do aviso, quando ele é deste campo. */
  readonly errorId: string | null;
  readonly className: string;
}

/** A cidade, com sugestões das que a distribuidora atende. */
export function ChanceCityField({ id, combo, inputRef, errorId, className }: Props) {
  const listId = `${id}-lista`;
  return (
    <div className={`grid gap-1 ${className}`}>
      <label htmlFor={id} className="text-rot font-bold">{CITY_LABEL}</label>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={combo.suggestions.length > 0}
          aria-controls={listId}
          aria-activedescendant={combo.active >= 0 ? optionId(listId, combo.active) : undefined}
          value={combo.query}
          onChange={(event) => { combo.type(event.target.value); }}
          onKeyDown={combo.onKeyDown}
          onBlur={combo.close}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={errorId === null ? undefined : true}
          aria-describedby={errorId ?? undefined}
          className={`${FIELD} w-full`}
        />
        <CitySuggestions id={listId} suggestions={combo.suggestions} active={combo.active} labelOf={combo.labelOf} onPick={combo.pick} />
      </div>
    </div>
  );
}
