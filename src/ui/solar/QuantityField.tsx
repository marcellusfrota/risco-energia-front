import { QUANTITY } from '../../domain/rules/solar/limits.ts';
import { NumberField } from './NumberField.tsx';

interface Props {
  readonly name: string;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

const STEP =
  'grid size-12 flex-none cursor-pointer place-items-center rounded-[0.7rem] border-2 border-data font-bold text-data ' +
  'hover:bg-data hover:text-white disabled:cursor-default disabled:border-line disabled:bg-transparent disabled:text-ink-2';

/** Quantos são: dá para tocar em menos e mais ou digitar. */
export function QuantityField({ name, value, onChange }: Props) {
  return (
    <div className="flex items-start gap-1">
      <button
        type="button"
        aria-label={`Menos: ${name}`}
        disabled={value <= QUANTITY.min}
        onClick={() => { onChange(value - 1); }}
        className={STEP}
      >
        −
      </button>
      <NumberField
        label="Quantidade"
        labelPlacement="hidden"
        digits={0}
        className="w-14 text-center"
        value={value}
        range={QUANTITY}
        onChange={onChange}
      />
      <button
        type="button"
        aria-label={`Mais: ${name}`}
        disabled={value >= QUANTITY.max}
        onClick={() => { onChange(value + 1); }}
        className={STEP}
      >
        +
      </button>
    </div>
  );
}
