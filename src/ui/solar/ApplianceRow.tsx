import { memo } from 'react';
import type { ApplianceType } from '../../domain/models/appliance.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import type { Item } from '../../domain/rules/solar/items.ts';
import { itemConsumption } from '../../domain/rules/solar/labels.ts';
import { MAXIMUM_NOTE } from '../../domain/rules/solar/texts.ts';
import { Icon } from '../components/Icon.tsx';
import { ApplianceOptions } from './ApplianceOptions.tsx';
import { QuantityField } from './QuantityField.tsx';
import { UseField } from './UseField.tsx';

interface Props {
  readonly item: Item;
  /** O tipo da lista publicada; nulo no aparelho que a pessoa cadastrou. */
  readonly type: ApplianceType | null;
  readonly dispatch: (action: DraftAction) => void;
  readonly onRemove: (id: string) => void;
}

export const removeButtonId = (id: string) => `remover-${id}`;

/**
 * O cartão de um aparelho: o consumo, quantos são e quanto usa, com as opções no pé. Só é redesenhado quando o aparelho
 * dele muda.
 */
export const ApplianceRow = memo(function ApplianceRow({ item, type, dispatch, onRemove }: Props) {
  const { id, name } = item;
  const titleId = `aparelho-${id}`;
  return (
    <li className="@container overflow-clip rounded-card border border-line">
      <div role="group" aria-labelledby={titleId} className="grid">
        <div className="grid gap-3 px-[min(1rem,4vw)] pt-3 pb-4">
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
              onClick={() => { onRemove(id); }}
              className="-mr-2 grid size-11 flex-none cursor-pointer place-items-center rounded-full text-ink-2 hover:bg-track hover:text-ink"
            >
              <Icon name="fechar" className="size-5" />
            </button>
          </div>
          {/* Rótulo, campo e erro em linhas comuns aos dois campos; em cartão muito estreito ou com letra grande, um embaixo do outro. */}
          <div className="grid gap-x-4 gap-y-1 @min-[16rem]:grid-cols-[auto_minmax(0,1fr)] sm:gap-x-6">
            <QuantityField name={name} value={item.quantity} onChange={(value) => { dispatch({ type: 'quantity', id, value }); }} />
            <UseField item={item} dispatch={dispatch} />
          </div>
        </div>
        <ApplianceOptions item={item} type={type} dispatch={dispatch} />
      </div>
    </li>
  );
});
