import { type SubmitEvent, useRef, useState } from 'react';
import { MAX_NAME_LENGTH } from '../../domain/rules/solar/draft.ts';
import { EMPTY_FREE_FORM, type FreeForm, type FreeFormErrors, readFreeForm } from '../../domain/rules/solar/freeForm.ts';
import type { FreeAppliance } from '../../domain/rules/solar/items.ts';
import { FormField } from './FormField.tsx';
import { CHOICE, CHOICE_INPUT, SOLID_BUTTON, TEXT_BUTTON } from './styles.ts';

interface Props {
  readonly disabled: boolean;
  readonly onAdd: (appliance: FreeAppliance) => void;
}

const MEASURES: readonly { readonly id: FreeForm['measure']; readonly name: string; readonly field: string }[] = [
  { id: 'hours', name: 'As horas que fica ligado', field: 'Horas por dia' },
  { id: 'month', name: 'O consumo em kWh por mês', field: 'kWh por mês' },
];

/** Aparelho que não está na lista: o nome, a potência e as horas de uso, ou o consumo do mês. */
export function FreeApplianceForm({ disabled, onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FREE_FORM);
  const [errors, setErrors] = useState<FreeFormErrors>({});
  const toggleRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const change = (next: Partial<FreeForm>, field?: keyof FreeFormErrors) => {
    setForm({ ...form, ...next });
    // O aviso some assim que a pessoa mexe no campo; só volta no próximo envio.
    if (field !== undefined) setErrors({ ...errors, [field]: undefined });
  };

  const close = () => {
    setOpen(false);
    setForm(EMPTY_FREE_FORM);
    setErrors({});
    toggleRef.current?.focus();
  };

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const read = readFreeForm(form);
    if ('errors' in read) {
      setErrors(read.errors);
      const [first] = (['name', 'watts', 'amount'] as const).filter((field) => read.errors[field] !== undefined);
      if (first !== undefined) formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onAdd(read.appliance);
    close();
  };

  return (
    <div className="grid gap-3">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        disabled={disabled && !open}
        onClick={() => { if (open) close(); else setOpen(true); }}
        className={TEXT_BUTTON}
      >
        Aparelho que não está na lista
      </button>
      {open && (
        <form ref={formRef} action="#" noValidate onSubmit={onSubmit} className="grid gap-4 rounded-card border-2 border-line p-[min(1rem,4vw)]">
          <FormField
            name="name" label="Nome do aparelho" value={form.name} error={errors.name} maxLength={MAX_NAME_LENGTH}
            onChange={(name) => { change({ name }, 'name'); }}
          />
          <FormField
            name="watts" label="Potência, em W" value={form.watts} error={errors.watts} inputMode="decimal"
            help="Está na etiqueta ou no manual."
            onChange={(watts) => { change({ watts }, 'watts'); }}
          />
          <fieldset>
            <legend className="text-rot font-bold">O que você sabe do uso?</legend>
            {MEASURES.map(({ id, name }) => (
              <label key={id} className={CHOICE}>
                <input
                  type="radio" name="measure" value={id} checked={form.measure === id} className={CHOICE_INPUT}
                  onChange={() => { change({ measure: id, amount: '' }, 'amount'); }}
                />
                {name}
              </label>
            ))}
          </fieldset>
          <FormField
            name="amount" label={MEASURES.find(({ id }) => id === form.measure)?.field ?? ''} value={form.amount} error={errors.amount}
            inputMode="decimal" onChange={(amount) => { change({ amount }, 'amount'); }}
          />
          <label className={CHOICE}>
            <input
              type="checkbox" checked={form.motor} className={CHOICE_INPUT}
              onChange={(event) => { change({ motor: event.target.checked }); }}
            />
            Tem motor (bomba, compressor, ventoinha)
          </label>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button type="submit" disabled={disabled} className={SOLID_BUTTON}>Adicionar à lista</button>
            <button type="button" onClick={close} className={TEXT_BUTTON}>Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}
