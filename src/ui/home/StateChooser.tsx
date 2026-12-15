import type { StateChoice } from '../../domain/models/stateChoice.ts';
import { Icon } from '../components/Icon.tsx';

interface Props {
  readonly choices: readonly StateChoice[];
  readonly value: string;
  readonly onChange: (code: string) => void;
}

const TILE =
  'relative grid min-h-20 place-items-center rounded-card border-2 px-3 py-2 text-center sm:min-h-24 ' +
  'has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-data';

/** Aparência de cada bloco: escolhido, disponível ou indisponível (cinza e tracejado: não depende só da cor). */
function lookOf(choice: StateChoice, checked: boolean): string {
  if (!choice.available) return 'cursor-not-allowed border-dashed border-line bg-track text-ink-2';
  if (checked) return 'cursor-pointer border-data bg-data text-white';
  return 'cursor-pointer border-line bg-white text-ink hover:border-data';
}

/** Escolha do estado: um rádio por estado, com cara de botão; o escolhido leva a marca no canto. */
export function StateChooser({ choices, value, onChange }: Props) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 block text-rot font-bold">Escolha seu estado</legend>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {choices.map((choice) => {
          const checked = choice.code === value;
          return (
            <label key={choice.code} className={`${TILE} ${lookOf(choice, checked)}`}>
              <input
                type="radio"
                name="estado"
                value={choice.code}
                checked={checked}
                disabled={!choice.available}
                onChange={() => {
                  onChange(choice.code);
                }}
                className="sr-only"
              />
              {checked && (
                <Icon name="marcado" className="absolute top-1.5 right-1.5 size-5 sm:top-3 sm:right-3 sm:size-7" />
              )}
              <span className="font-title text-[clamp(1.125rem,0.9rem+1vw,1.625rem)] leading-tight font-semibold text-balance">
                {choice.name}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
