import { useRef, useState } from 'react';
import type { ApplianceModel, ModelUnit } from '../../domain/models/appliance.ts';
import { ModelPicker } from './ModelPicker.tsx';
import { TEXT_BUTTON } from './styles.ts';

interface Props {
  readonly group: string;
  readonly name: string;
  /** O modelo já escolhido, como aparece na linha. */
  readonly chosen: string | null;
  /** Nulo: volta ao valor comum. */
  readonly onChoose: (model: ApplianceModel | null, unit: ModelUnit) => void;
}

/** "Sei o modelo": abre a busca dentro da linha; só aí a lista de modelos é baixada. */
export function ModelChoice({ group, name, chosen, onChoose }: Props) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const label = chosen === null ? 'Sei o modelo' : 'Trocar modelo';
  return (
    <div className="grid gap-3">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        onClick={() => { setOpen((value) => !value); }}
        className={TEXT_BUTTON}
      >
        {open ? 'Fechar a busca de modelo' : label}
        <span className="sr-only">: {name}</span>
      </button>
      {open && (
        <ModelPicker
          group={group}
          canReset={chosen !== null}
          onChoose={(model, unit) => {
            onChoose(model, unit);
            setOpen(false);
            // A busca some: o foco volta para o botão que a abriu.
            toggleRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}
