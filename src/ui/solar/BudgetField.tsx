import { BUDGET_CAVEAT, budgetSentence } from '../../domain/rules/solar/budget.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import { BUDGET } from '../../domain/rules/solar/limits.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { NumberField } from './NumberField.tsx';

interface Props {
  readonly value: number | null;
  readonly monthlyBill: number;
  readonly dispatch: (action: DraftAction) => void;
}

/** O orçamento que a pessoa já tem, contado em tempo de conta de luz. */
export function BudgetField({ value, monthlyBill, dispatch }: Props) {
  const sentence = value === null ? null : budgetSentence(value, monthlyBill);
  return (
    <div className="grid gap-2">
      <NumberField
        optional
        label="Já tem um orçamento? Digite o valor, em reais"
        className="w-40"
        range={BUDGET}
        value={value}
        onChange={(budget) => { dispatch({ type: 'budget', value: budget }); }}
      />
      {sentence !== null && (
        <>
          <Paragraph>{sentence}</Paragraph>
          <Note>{BUDGET_CAVEAT}</Note>
        </>
      )}
    </div>
  );
}
