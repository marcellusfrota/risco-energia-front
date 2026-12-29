import { useId } from 'react';
import type { Range } from '../../domain/rules/solar/limits.ts';
import { ERROR, FIELD } from './styles.ts';
import { useNumberText } from './useNumberText.ts';

interface Common {
  readonly label: string;
  readonly range: Range;
  /** Casas decimais mostradas; zero também troca o teclado do celular. */
  readonly digits?: number;
  readonly help?: string;
  /** Rótulo em cima do campo, depois dele ("horas por dia") ou só para o leitor de tela. */
  readonly labelPlacement?: 'above' | 'after' | 'hidden';
  /** Largura do campo. */
  readonly className?: string;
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

const LABEL = { above: 'text-rot font-bold', after: 'text-rot', hidden: 'sr-only' } as const;

/** Campo de número da calculadora, com o rótulo, a ajuda e o erro ligados a ele. */
export function NumberField(props: RequiredProps | OptionalProps) {
  const { label, value, range, digits = 2, help, labelPlacement = 'above', className = 'w-32' } = props;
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
    <div className="grid justify-items-start gap-1">
      <div className={labelPlacement === 'after' ? 'flex items-center gap-2' : 'grid justify-items-start gap-1'}>
        <label htmlFor={id} className={`${LABEL[labelPlacement]} ${labelPlacement === 'after' ? 'order-1' : ''}`}>
          {label}
        </label>
        <input
          id={id}
          type="text"
          inputMode={digits === 0 ? 'numeric' : 'decimal'}
          autoComplete="off"
          enterKeyHint="done"
          value={shown}
          onChange={(event) => { type(event.target.value); }}
          onBlur={commit}
          onKeyDown={(event) => { if (event.key === 'Enter') commit(); }}
          aria-invalid={error === null ? undefined : true}
          aria-describedby={describedBy === '' ? undefined : describedBy}
          className={`${FIELD} ${className}`}
        />
      </div>
      {help !== undefined && <p id={`${id}-ajuda`} className="max-w-[34rem] text-note text-ink-2">{help}</p>}
      {error !== null && <p id={`${id}-erro`} className={ERROR}>{error}</p>}
    </div>
  );
}
