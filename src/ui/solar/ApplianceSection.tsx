import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import type { ApplianceType } from '../../domain/models/appliance.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import type { Item } from '../../domain/rules/solar/items.ts';
import { MAX_ITEMS } from '../../domain/rules/solar/limits.ts';
import { IN_OUTAGE_HELP, LIST_EMPTY, LIST_FULL, LIST_PRIVACY } from '../../domain/rules/solar/texts.ts';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { ADD_FIELD, AddAppliance } from './AddAppliance.tsx';
import { ApplianceRow, removeButtonId } from './ApplianceRow.tsx';
import { FreeApplianceForm } from './FreeApplianceForm.tsx';
import { RestartButton } from './RestartButton.tsx';
import { STEP_HEADING } from './useStep.ts';

interface Props {
  readonly types: readonly ApplianceType[];
  readonly items: readonly Item[];
  readonly dispatch: (action: DraftAction) => void;
}

/** Os aparelhos da pessoa, com o que muda o consumo de cada um. */
export function ApplianceSection({ types, items, dispatch }: Props) {
  const announce = useAnnounce();
  // Ao recomeçar, os campos são refeitos: o que estava digitado neles não pode sobrar.
  const [restarts, setRestarts] = useState(0);
  const nextFocus = useRef<string | null>(null);
  const shown = useRef(items);
  const byId = new Map(types.map((type) => [type.id, type]));
  const full = items.length >= MAX_ITEMS;

  // O botão tocado sai com a linha: o foco vai para o da linha vizinha ou, com a lista vazia, para o de adicionar.
  useEffect(() => {
    shown.current = items;
    if (nextFocus.current === null) return;
    document.getElementById(nextFocus.current)?.focus();
    nextFocus.current = null;
  }, [items]);

  // Sempre a mesma função, para as outras linhas não serem redesenhadas a cada mudança.
  const remove = useCallback((id: string) => {
    const index = shown.current.findIndex((item) => item.id === id);
    const item = shown.current[index];
    if (item === undefined) return;
    const neighbor = shown.current[index + 1] ?? shown.current[index - 1];
    nextFocus.current = neighbor === undefined ? ADD_FIELD : removeButtonId(neighbor.id);
    announce(`${item.name} saiu da lista.`);
    dispatch({ type: 'remove', id });
  }, [announce, dispatch]);

  const restart = () => {
    dispatch({ type: 'restart' });
    setRestarts((count) => count + 1);
    // O botão sai da tela com os campos antigos: o foco vai para o título do passo.
    document.getElementById(STEP_HEADING)?.focus();
  };

  return (
    <Fragment key={restarts}>
      <Note>{IN_OUTAGE_HELP}</Note>
      {items.length === 0 ? (
        <Paragraph>{LIST_EMPTY}</Paragraph>
      ) : (
        <ul className="grid gap-3">
          {items.map((item) => (
            <ApplianceRow
              key={item.id}
              item={item}
              type={item.typeId === null ? null : (byId.get(item.typeId) ?? null)}
              dispatch={dispatch}
              onRemove={remove}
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
      <Note>{LIST_PRIVACY}</Note>
      <RestartButton onRestart={restart} />
    </Fragment>
  );
}
