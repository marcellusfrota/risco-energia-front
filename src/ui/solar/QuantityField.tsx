import { QUANTITY } from '../../domain/rules/solar/limits.ts';
import { NumberField } from './NumberField.tsx';

interface Props {
  readonly name: string;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

// Em px: o alvo do toque já tem o tamanho certo, e com a letra em 200% ele não alarga a página.
const STEP =
  'grid size-[48px] flex-none cursor-pointer place-items-center rounded-[0.7rem] border-2 border-data font-bold text-data ' +
  'hover:bg-data hover:text-white disabled:cursor-default disabled:border-line disabled:bg-transparent disabled:text-ink-2';

/** Quantos são: dá para tocar em menos e mais ou digitar. */
export function QuantityField({ name, value, onChange }: Props) {
  const button = (label: string, sign: string, next: number, disabled: boolean) => (
    <button type="button" aria-label={`${label}: ${name}`} disabled={disabled} onClick={() => { onChange(next); }} className={STEP}>
      {sign}
    </button>
  );
  return (
    <NumberField
      label="Quantidade"
      sideBySide
      digits={0}
      className="w-12 px-1! text-center"
      value={value}
      range={QUANTITY}
      onChange={onChange}
      before={button('Menos', '−', value - 1, value <= QUANTITY.min)}
      after={button('Mais', '+', value + 1, value >= QUANTITY.max)}
    />
  );
}
