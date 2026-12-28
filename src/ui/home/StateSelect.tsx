import type { StateSummary } from '../../domain/models/states.ts';
import { STATE_FLAGS } from './stateFlags.ts';

interface Props {
  readonly choices: readonly StateSummary[];
  readonly value: string;
  readonly onChange: (code: string) => void;
}

/** A bandeira ao lado do nome: decorativa, porque o nome já diz tudo. */
function Flag({ state }: { readonly state: string }) {
  const src = STATE_FLAGS[state];
  return src === undefined ? null : <img src={src} alt="" className="state-flag" />;
}

/**
 * Escolha do estado, num seletor nativo do tamanho do campo da cidade. As bandeiras da lista só aparecem
 * nos navegadores que aceitam imagem nas opções; a do campo fechado fica por cima dele, para aparecer em
 * todos. A aparência está em `theme/state-select.css`.
 */
export function StateSelect({ choices, value, onChange }: Props) {
  return (
    <div>
      <label htmlFor="campo-estado" className="mb-2 block text-rot font-bold">
        Escolha seu estado
      </label>
      <div className="state-field">
        <select
          id="campo-estado"
          name="estado"
          value={value}
          onChange={(event) => { onChange(event.target.value); }}
          className="state-select"
        >
          {choices.map((state) => (
            <option key={state.code} value={state.code}>
              <Flag state={state.code} />
              {state.name}
            </option>
          ))}
        </select>
        <Flag state={value} />
      </div>
    </div>
  );
}
