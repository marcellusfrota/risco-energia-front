import { keepUnits } from '../../domain/format/text.ts';
import { BUDGET_TEXTS, budgetCaveat, budgetSentence } from '../../domain/rules/solar/budget.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import { BUDGET } from '../../domain/rules/solar/limits.ts';
import type { Mode } from '../../domain/rules/solar/settings.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { NumberField } from './NumberField.tsx';
import { SUBHEADING } from './styles.ts';

interface Props {
  readonly value: number | null;
  readonly monthlyBill: number;
  readonly mode: Mode;
  readonly dispatch: (action: DraftAction) => void;
}

/** O preço que pediram pelo sistema, contado em tempo de conta de luz. */
export function BudgetField({ value, monthlyBill, mode, dispatch }: Props) {
  const sentence = value === null ? null : budgetSentence(value, monthlyBill);
  return (
    <div className="grid gap-3 border-t border-line pt-5">
      <div className="grid gap-1">
        <h3 className={SUBHEADING}>{BUDGET_TEXTS.title}</h3>
        <Note>{BUDGET_TEXTS.text}</Note>
      </div>
      <NumberField
        optional
        label={BUDGET_TEXTS.label}
        className="w-40"
        range={BUDGET}
        value={value}
        onChange={(budget) => { dispatch({ type: 'budget', value: budget }); }}
      />
      {sentence !== null && (
        <>
          <Paragraph><strong>{keepUnits(sentence)}</strong></Paragraph>
          <Note>{budgetCaveat(mode)}</Note>
        </>
      )}
    </div>
  );
}
