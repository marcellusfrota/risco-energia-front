import { type ReactNode, useId } from 'react';
import { keepUnits } from '../../domain/format/text.ts';
import type { Range } from '../../domain/format/typedNumber.ts';
import { ERROR, FIELD } from './styles.ts';
import { useNumberText } from './useNumberText.ts';

interface Common {
  readonly label: string;
  readonly range: Range;
  /** Casas decimais mostradas; zero também troca o teclado do celular. */
  readonly digits?: number;
  readonly help?: string;
  /** Ao lado de outro campo, na grade da linha: rótulo, campo e erro alinhados com os do vizinho. */
  readonly sideBySide?: boolean;
  /** Botões colados no campo. */
  readonly before?: ReactNode;
  readonly after?: ReactNode;
  /** Largura do campo. */
  readonly className?: string;
  readonly disabled?: boolean;
}

interface RequiredProps extends Common {
  readonly optional?: false;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

interface OptionalProps extends Common {
  readonly optional: true;
  readonly value: number | null;
  readonly onChange: (value: number | null) => void;
}

/** Campo de número da calculadora, com o rótulo, a ajuda e o erro ligados a ele. */
export function NumberField(props: RequiredProps | OptionalProps) {
  const { label, value, range, digits = 2, help, sideBySide = false, before, after, className = 'w-32', disabled = false } = props;
  const id = useId();
  const { shown, error, type, commit } = useNumberText({
    value,
    range,
    digits,
    optional: props.optional === true,
    onChange: (next) => {
      if (props.optional === true) props.onChange(next);
      else if (next !== null) props.onChange(next);
    },
  });
  const describedBy = [help !== undefined && `${id}-ajuda`, error !== null && `${id}-erro`].filter((part) => part !== false).join(' ');
  return (
    <div className={`grid min-w-0 justify-items-start gap-1 ${sideBySide ? 'row-span-3 grid-rows-subgrid' : ''}`}>
      <label htmlFor={id} className={sideBySide ? 'self-end text-note leading-tight' : 'text-rot font-bold'}>{label}</label>
      <div className="flex max-w-full min-w-0 gap-1">
        {before}
        <input
          id={id}
          type="text"
          inputMode={digits === 0 ? 'numeric' : 'decimal'}
          autoComplete="off"
          enterKeyHint="done"
          disabled={disabled}
          value={shown}
          onChange={(event) => { type(event.target.value); }}
          onBlur={commit}
          onKeyDown={(event) => { if (event.key === 'Enter') commit(); }}
          aria-invalid={error === null ? undefined : true}
          aria-describedby={describedBy === '' ? undefined : describedBy}
          className={`${FIELD} ${className}`}
        />
        {after}
      </div>
      {help !== undefined && <p id={`${id}-ajuda`} className="max-w-[34rem] text-note text-ink-2">{keepUnits(help)}</p>}
      {error !== null && <p id={`${id}-erro`} className={ERROR}>{error}</p>}
    </div>
  );
}
