import type { Mode } from '../../domain/rules/solar/settings.ts';
import { MODES } from '../../domain/rules/solar/texts.ts';
import { CHOICE_INPUT } from './styles.ts';

interface Props {
  readonly mode: Mode;
  readonly onChange: (mode: Mode) => void;
}

/** Com a rede da rua (híbrido) ou sem ela (off-grid). */
export function ModeStep({ mode, onChange }: Props) {
  return (
    <fieldset className="grid gap-3">
      <legend className="sr-only">Tipo de sistema</legend>
      {MODES.map(({ id, name, kind, detail }) => (
        <label
          key={id}
          className="flex cursor-pointer items-start gap-3 rounded-[0.9rem] border-2 border-line px-4 py-4 text-rot has-checked:border-data has-checked:bg-paper"
        >
          <input
            type="radio" name="sistema" value={id} checked={mode === id} onChange={() => { onChange(id); }}
            className={`${CHOICE_INPUT} mt-0.5`}
          />
          <span className="grid gap-1">
            <span className="font-bold">{name}</span>{' '}
            <span className="text-note text-ink-2">{`${kind}. ${detail}`}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
