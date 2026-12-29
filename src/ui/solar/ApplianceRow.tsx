import type { ApplianceType } from '../../domain/models/appliance.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import type { Item } from '../../domain/rules/solar/items.ts';
import { itemConsumption } from '../../domain/rules/solar/labels.ts';
import { USE } from '../../domain/rules/solar/limits.ts';
import { ALWAYS_ON, MAXIMUM_NOTE, USE_LABELS } from '../../domain/rules/solar/texts.ts';
import { Icon } from '../components/Icon.tsx';
import { ModelChoice } from './ModelChoice.tsx';
import { NumberField } from './NumberField.tsx';
import { QuantityField } from './QuantityField.tsx';
import { CHOICE, CHOICE_INPUT } from './styles.ts';

interface Props {
  readonly item: Item;
  /** O tipo da lista publicada; nulo no aparelho que a pessoa cadastrou. */
  readonly type: ApplianceType | null;
  readonly dispatch: (action: DraftAction) => void;
  readonly onRemove: () => void;
}

export const removeButtonId = (id: string) => `remover-${id}`;

/** Uma linha da lista: quantos são, quanto usa, se fica ligado sem luz e, quando há, o modelo. */
export function ApplianceRow({ item, type, dispatch, onRemove }: Props) {
  const { id, name, usage, use } = item;
  const titleId = `aparelho-${id}`;
  return (
    // `scroll-mb`: o campo que recebe o foco não fica escondido atrás do resumo, que é fixo no pé da tela.
    <li className="border-b border-line py-4 [&_button]:scroll-mb-28 [&_input]:scroll-mb-28">
      <div role="group" aria-labelledby={titleId} className="grid gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="grid gap-0.5 pt-1.5">
            <h3 id={titleId} className="text-rot leading-snug font-bold">{name}</h3>
            {item.model !== null && <p className="text-note">{item.model}</p>}
            <p className="text-note text-ink-2">
              {itemConsumption(item)}
              {item.maximum && `. ${MAXIMUM_NOTE}`}
            </p>
          </div>
          <button
            type="button"
            id={removeButtonId(id)}
            aria-label={`Remover ${name}`}
            onClick={onRemove}
            className="-mr-2 grid size-11 flex-none cursor-pointer place-items-center rounded-full text-ink-2 hover:bg-track hover:text-ink"
          >
            <Icon name="fechar" className="size-5" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <QuantityField name={name} value={item.quantity} onChange={(value) => { dispatch({ type: 'quantity', id, value }); }} />
          {usage === 'always' ? (
            <p className="text-rot">{ALWAYS_ON}</p>
          ) : (
            <NumberField
              label={USE_LABELS[usage]}
              labelPlacement="after"
              className="w-16 text-center"
              value={use}
              range={USE[usage]}
              onChange={(value) => { dispatch({ type: 'use', id, value }); }}
            />
          )}
          <label className={CHOICE}>
            <input
              type="checkbox"
              checked={item.inOutage}
              onChange={(event) => { dispatch({ type: 'inOutage', id, value: event.target.checked }); }}
              className={CHOICE_INPUT}
            />
            Fica ligado sem luz
          </label>
          {type?.group != null && (
            <ModelChoice
              group={type.group}
              name={name}
              chosen={item.model}
              onChoose={(model, unit) => { dispatch({ type: 'model', id, model, unit, appliance: type }); }}
            />
          )}
        </div>
      </div>
    </li>
  );
}
