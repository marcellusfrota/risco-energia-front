import { useId } from 'react';
import { CHOICE, CHOICE_INPUT } from './styles.ts';

interface Props<T extends string> {
  readonly legend: string;
  readonly options: readonly { readonly id: T; readonly name: string }[];
  readonly value: T;
  readonly help?: string;
  readonly onChange: (value: T) => void;
}

/** Poucas opções, todas à vista, uma escolhida por vez. */
export function RadioGroup<T extends string>({ legend, options, value, help, onChange }: Props<T>) {
  const id = useId();
  return (
    <fieldset aria-describedby={help === undefined ? undefined : `${id}-ajuda`}>
      <legend className="text-rot font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-x-6">
        {options.map((option) => (
          <label key={option.id} className={CHOICE}>
            <input
              type="radio"
              name={id}
              value={option.id}
              checked={option.id === value}
              onChange={() => { onChange(option.id); }}
              className={CHOICE_INPUT}
            />
            {option.name}
          </label>
        ))}
      </div>
      {help !== undefined && <p id={`${id}-ajuda`} className="text-note text-ink-2">{help}</p>}
    </fieldset>
  );
}
