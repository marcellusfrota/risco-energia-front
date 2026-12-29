import type { DistributorSummary } from '../../domain/models/distributorList.ts';
import { FIELD } from './styles.ts';

interface Props {
  readonly choices: readonly DistributorSummary[];
  /** Nulo enquanto a pessoa não escolhe. */
  readonly value: string | null;
  readonly onChange: (code: string) => void;
}

/** Onde mais de uma distribuidora atende a cidade, a pessoa diz qual é a dela: o preço muda. */
export function DistributorSelect({ choices, value, onChange }: Props) {
  return (
    <div className="grid justify-items-start gap-1">
      <label htmlFor="campo-distribuidora" className="text-rot font-bold">
        Qual é a sua distribuidora?
      </label>
      <select
        id="campo-distribuidora"
        value={value ?? ''}
        onChange={(event) => { onChange(event.target.value); }}
        aria-describedby="distribuidora-ajuda"
        className={`${FIELD} w-full max-w-md cursor-pointer`}
      >
        <option value="" disabled hidden>
          Escolha na lista
        </option>
        {choices.map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
      <p id="distribuidora-ajuda" className="text-note text-ink-2">O nome está na sua conta de luz.</p>
    </div>
  );
}
