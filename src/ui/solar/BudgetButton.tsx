import { useState } from 'react';
import { BUDGET_TEXTS } from '../../domain/rules/solar/budget.ts';
import { Icon } from '../components/Icon.tsx';
import { BudgetDialog, type BudgetProps } from './BudgetDialog.tsx';
import { OUTLINE_BUTTON } from './styles.ts';

/** Abre a janela em que a pessoa digita o preço do sistema. O valor fica guardado com a lista. */
export function BudgetButton(props: BudgetProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => { setOpen(true); }} className={OUTLINE_BUTTON}>
        <Icon name="moedas" className="size-6" />
        {BUDGET_TEXTS.open}
      </button>
      {open && <BudgetDialog {...props} onClose={() => { setOpen(false); }} />}
    </>
  );
}
