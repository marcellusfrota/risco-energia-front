import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useApplianceModels } from '../../application/queries/queries.ts';
import type { ApplianceModel, ApplianceModelList, ModelUnit } from '../../domain/models/appliance.ts';
import { modelLabel } from '../../domain/rules/solar/items.ts';
import { matchesText, modelValue } from '../../domain/rules/solar/labels.ts';
import { indexModels, searchModels } from '../../domain/rules/solar/modelSearch.ts';
import { MODEL_TEXTS } from '../../domain/rules/solar/texts.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { FIELD, TEXT_BUTTON } from './styles.ts';

const LIMIT = 20;

interface PickerProps {
  /** Já há um modelo escolhido: mostra o botão de voltar ao valor comum. */
  readonly canReset: boolean;
  readonly onChoose: (model: ApplianceModel | null, unit: ModelUnit) => void;
}

/** A busca pronta para usar, em ordem alfabética e sem destaque para nenhuma marca. */
function ModelSearch({ models, canReset, onChoose }: PickerProps & { readonly models: ApplianceModelList }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  // Alguns grupos passam de dois mil modelos: o campo responde na hora, e a lista vem logo atrás.
  const query = useDeferredValue(text);
  const index = useMemo(() => indexModels(models.items), [models]);
  const found = useMemo(() => searchModels(index, query, LIMIT), [index, query]);
  useEffect(() => { inputRef.current?.focus(); }, []);

  return (
    <div className="grid gap-2 rounded-card border-2 border-line p-3">
      <label htmlFor={id} className="text-rot font-bold">Marca ou modelo</label>
      <input
        ref={inputRef}
        id={id}
        type="search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        value={text}
        onChange={(event) => { setText(event.target.value); }}
        className={FIELD}
      />
      <p aria-live="polite" className="text-note text-ink-2">{found.total === 0 ? MODEL_TEXTS.none : matchesText(found.items.length, found.total)}</p>
      <ul className="grid max-h-80 overflow-y-auto">
        {found.items.map((model, i) => (
          // A posição entra na chave porque a mesma marca e modelo aparece mais de uma vez na lista de origem.
          <li key={`${modelLabel(model)}-${i}`} className="border-t border-line">
            <button
              type="button"
              onClick={() => { onChoose(model, models.unit); }}
              className="grid min-h-12 w-full cursor-pointer py-2 text-start text-note hover:bg-track"
            >
              <span className="font-bold">{modelLabel(model)}</span>
              <span className="text-ink-2">{modelValue(model.value, models.unit)}</span>
            </button>
          </li>
        ))}
      </ul>
      {canReset && (
        <button type="button" onClick={() => { onChoose(null, models.unit); }} className={TEXT_BUTTON}>
          Usar o valor comum
        </button>
      )}
    </div>
  );
}

/** Os modelos de um grupo; sem eles, a calculadora segue com o valor comum. */
export function ModelPicker({ group, ...props }: PickerProps & { readonly group: string }) {
  const models = useApplianceModels(group);
  if (models.data !== undefined) return <ModelSearch models={models.data} {...props} />;
  if (models.isError) {
    return (
      <div className="grid justify-items-start gap-3">
        <Note>{MODEL_TEXTS.off}</Note>
        <RetryButton onRetry={() => { void models.refetch(); }} />
      </div>
    );
  }
  return <div aria-busy="true"><Note>Carregando os modelos…</Note></div>;
}
