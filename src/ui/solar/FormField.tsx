import { useId } from 'react';
import { ERROR, FIELD } from './styles.ts';

interface Props {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly error?: string | undefined;
  readonly help?: string;
  readonly maxLength?: number;
  readonly inputMode?: 'text' | 'decimal';
  readonly onChange: (value: string) => void;
}

/** Campo de um formulário que só é conferido ao enviar. */
export function FormField({ name, label, value, error, help, maxLength, inputMode = 'text', onChange }: Props) {
  const id = useId();
  const describedBy = [help !== undefined && `${id}-ajuda`, error !== undefined && `${id}-erro`].filter((part) => part !== false).join(' ');
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-rot font-bold">{label}</label>
      <input
        id={id}
        name={name}
        type="text"
        inputMode={inputMode}
        autoComplete="off"
        maxLength={maxLength}
        value={value}
        onChange={(event) => { onChange(event.target.value); }}
        aria-invalid={error === undefined ? undefined : true}
        aria-describedby={describedBy === '' ? undefined : describedBy}
        className={`${FIELD} ${inputMode === 'decimal' ? 'w-32' : 'w-full max-w-md'}`}
      />
      {help !== undefined && <p id={`${id}-ajuda`} className="text-note text-ink-2">{help}</p>}
      {error !== undefined && <p id={`${id}-erro`} className={ERROR}>{error}</p>}
    </div>
  );
}
