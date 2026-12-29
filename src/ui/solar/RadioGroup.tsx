import { useId } from 'react';
import { keepUnits } from '../../domain/format/text.ts';
import { CHOICE, CHOICE_INPUT } from './styles.ts';

interface Props<T extends string> {
  readonly legend: string;
  readonly options: readonly { readonly id: T; readonly name: string; readonly detail: string }[];
  readonly value: T;
  readonly onChange: (value: T) => void;
}

/** Poucas opções, todas à vista, uma escolhida por vez, com o que cada uma muda. */
export function RadioGroup<T extends string>({ legend, options, value, onChange }: Props<T>) {
  const id = useId();
  return (
    <fieldset>
      <legend className="text-rot font-bold">{legend}</legend>
      <div className="grid">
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
            <span>
              {option.name}
              <span className="text-note text-ink-2">{`: ${keepUnits(option.detail)}`}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
