import { type SubmitEvent, useMemo, useState } from 'react';
import type { ApplianceType } from '../../domain/models/appliance.ts';
import { FIELD, SOLID_BUTTON } from './styles.ts';

interface Props {
  readonly types: readonly ApplianceType[];
  readonly disabled: boolean;
  readonly onAdd: (type: ApplianceType) => void;
}

/** `id` do campo, para receber o foco quando a lista fica vazia. */
export const ADD_FIELD = 'campo-aparelho';

/** Os tipos por assunto, na ordem em que a lista publicada os traz. */
function byCategory(types: readonly ApplianceType[]): readonly (readonly [string, readonly ApplianceType[]])[] {
  const groups = new Map<string, ApplianceType[]>();
  for (const type of types) groups.set(type.category, [...(groups.get(type.category) ?? []), type]);
  return [...groups];
}

/** Adiciona um aparelho da lista, num seletor nativo separado por assunto. */
export function AddAppliance({ types, disabled, onAdd }: Props) {
  const groups = useMemo(() => byCategory(types), [types]);
  const [selected, setSelected] = useState('');

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const type = types.find(({ id }) => id === selected);
    if (type === undefined) return;
    onAdd(type);
    setSelected('');
  };

  return (
    <form action="#" onSubmit={onSubmit} className="grid gap-1">
      <label htmlFor={ADD_FIELD} className="text-rot font-bold">Adicionar aparelho</label>
      <div className="flex flex-wrap gap-2">
        <select
          id={ADD_FIELD}
          required
          disabled={disabled}
          value={selected}
          onChange={(event) => { setSelected(event.target.value); }}
          className={`${FIELD} w-0 grow basis-60 cursor-pointer`}
        >
          <option value="">Escolha na lista</option>
          {groups.map(([category, items]) => (
            <optgroup key={category} label={category}>
              {items.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </optgroup>
          ))}
        </select>
        <button type="submit" disabled={disabled} className={SOLID_BUTTON}>Adicionar</button>
      </div>
    </form>
  );
}
