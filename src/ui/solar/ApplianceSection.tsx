import { useEffect, useRef } from 'react';
import type { ApplianceType } from '../../domain/models/appliance.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import type { Item } from '../../domain/rules/solar/items.ts';
import { MAX_ITEMS } from '../../domain/rules/solar/limits.ts';
import { LIST_EMPTY, LIST_FULL, LIST_LEAD, LIST_PRIVACY, LIST_TITLE } from '../../domain/rules/solar/texts.ts';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { ADD_FIELD, AddAppliance } from './AddAppliance.tsx';
import { ApplianceRow, removeButtonId } from './ApplianceRow.tsx';
import { FreeApplianceForm } from './FreeApplianceForm.tsx';
import { RestartButton } from './RestartButton.tsx';
import { CARD, HEADING } from './styles.ts';
import { SummaryBar } from './SummaryBar.tsx';

interface Props {
  readonly types: readonly ApplianceType[];
  readonly items: readonly Item[];
  readonly summary: readonly string[];
  /** A lista acabou de recomeçar: o foco volta para o título dela. */
  readonly restarted: boolean;
  readonly dispatch: (action: DraftAction) => void;
  readonly onRestart: () => void;
}

/** Os aparelhos da pessoa, com o que muda o consumo de cada um, e o resumo da conta sempre à vista. */
export function ApplianceSection({ types, items, summary, restarted, dispatch, onRestart }: Props) {
  const announce = useAnnounce();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const nextFocus = useRef<string | null>(null);
  const byId = new Map(types.map((type) => [type.id, type]));
  const full = items.length >= MAX_ITEMS;

  useEffect(() => {
    if (restarted) titleRef.current?.focus();
  }, [restarted]);

  // O botão tocado sai com a linha: o foco vai para o da linha vizinha ou, com a lista vazia, para o de adicionar.
  useEffect(() => {
    if (nextFocus.current === null) return;
    document.getElementById(nextFocus.current)?.focus();
    nextFocus.current = null;
  }, [items]);

  const remove = (item: Item, index: number) => {
    const neighbor = items[index + 1] ?? items[index - 1];
    nextFocus.current = neighbor === undefined ? ADD_FIELD : removeButtonId(neighbor.id);
    announce(`${item.name} saiu da lista.`);
    dispatch({ type: 'remove', id: item.id });
  };

  return (
    <section aria-labelledby="titulo-aparelhos" className={CARD}>
      <div className="grid gap-1">
        <h2 id="titulo-aparelhos" ref={titleRef} tabIndex={-1} className={HEADING}>{LIST_TITLE}</h2>
        <Note>{LIST_LEAD}</Note>
      </div>
      {items.length === 0 ? (
        <Paragraph>{LIST_EMPTY}</Paragraph>
      ) : (
        <ul className="grid border-t border-line">
          {items.map((item, index) => (
            <ApplianceRow
              key={item.id}
              item={item}
              type={item.typeId === null ? null : (byId.get(item.typeId) ?? null)}
              dispatch={dispatch}
              onRemove={() => { remove(item, index); }}
            />
          ))}
        </ul>
      )}
      {full && <Note>{LIST_FULL}</Note>}
      <AddAppliance
        types={types}
        disabled={full}
        onAdd={(appliance) => {
          announce(`${appliance.name} entrou na lista.`);
          dispatch({ type: 'add', appliance });
        }}
      />
      <FreeApplianceForm
        disabled={full}
        onAdd={(appliance) => {
          announce(`${appliance.name} entrou na lista.`);
          dispatch({ type: 'addFree', appliance });
        }}
      />
      <RestartButton onRestart={onRestart} />
      <Note>{LIST_PRIVACY}</Note>
      <SummaryBar parts={summary} />
    </section>
  );
}
