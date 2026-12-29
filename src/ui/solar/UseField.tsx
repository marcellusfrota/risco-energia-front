import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import { hasAllDayChoice, type Item } from '../../domain/rules/solar/items.ts';
import { USE } from '../../domain/rules/solar/limits.ts';
import { OWN_MONTHLY_USE, USE_LABELS } from '../../domain/rules/solar/texts.ts';
import { NumberField } from './NumberField.tsx';

interface Props {
  readonly item: Item;
  readonly dispatch: (action: DraftAction) => void;
}

/** Quanto o aparelho é usado; ligado o dia todo, o campo mostra 24 e fica travado. */
export function UseField({ item, dispatch }: Props) {
  const { id, usage, use, allDay } = item;
  if (allDay && !hasAllDayChoice(item)) return <p className="text-rot">{OWN_MONTHLY_USE}</p>;
  const range = USE[usage];
  return (
    <NumberField
      label={USE_LABELS[usage]}
      sideBySide
      className="w-16 text-center"
      value={allDay ? range.max : use}
      range={range}
      disabled={allDay}
      onChange={(value) => { dispatch({ type: 'use', id, value }); }}
    />
  );
}
