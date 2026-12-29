import { useId } from 'react';
import { keepUnits } from '../../domain/format/text.ts';
import { BUDGET_TEXTS, budgetCaveat, budgetSentence } from '../../domain/rules/solar/budget.ts';
import { BUDGET } from '../../domain/rules/solar/limits.ts';
import type { Mode } from '../../domain/rules/solar/settings.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { DialogFrame } from './DialogFrame.tsx';
import { NumberField } from './NumberField.tsx';
import { SUBHEADING } from './styles.ts';

export interface BudgetProps {
  readonly value: number | null;
  readonly monthlyBill: number;
  readonly mode: Mode;
  readonly onChange: (budget: number | null) => void;
}

/** O preço que pediram pelo sistema, contado em tempo de conta de luz. */
export function BudgetDialog({ value, monthlyBill, mode, onChange, onClose }: BudgetProps & { readonly onClose: () => void }) {
  const titleId = useId();
  const sentence = value === null ? null : budgetSentence(value, monthlyBill);
  return (
    // Presa pelo alto: o resultado aparece enquanto a pessoa digita, e no meio da tela o campo sairia do lugar.
    <DialogFrame titleId={titleId} className="mx-auto mt-[10dvh] max-h-[86dvh] w-[min(34rem,94vw)]" onClose={onClose}>
      <div className="grid gap-4 wrap-anywhere">
        <div className="grid gap-1">
          <h1 id={titleId} className={SUBHEADING}>{BUDGET_TEXTS.title}</h1>
          <Note>{BUDGET_TEXTS.text}</Note>
        </div>
        <NumberField optional label={BUDGET_TEXTS.label} className="w-40" range={BUDGET} value={value} onChange={onChange} />
        {sentence !== null && (
          <>
            <Paragraph><strong>{keepUnits(sentence)}</strong></Paragraph>
            <Note>{budgetCaveat(mode)}</Note>
          </>
        )}
      </div>
    </DialogFrame>
  );
}
