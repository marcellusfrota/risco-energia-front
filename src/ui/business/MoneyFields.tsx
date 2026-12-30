import type { RefObject } from 'react';
import type { BusinessInput } from '../../domain/rules/business/input.ts';
import { AMOUNT_FIELD, COST_FIELD } from '../../domain/rules/business/texts.ts';
import { TEXT_BUTTON } from '../components/formStyles.ts';
import { MoneyField } from './MoneyField.tsx';

interface Props {
  readonly id: string;
  readonly input: BusinessInput;
  /** A pessoa mudou uma resposta. */
  readonly onInput: (input: BusinessInput) => void;
  /** Só a escrita do valor mudou. */
  readonly onTidy: (input: BusinessInput) => void;
  readonly amountRef: RefObject<HTMLInputElement | null>;
  readonly costRef: RefObject<HTMLInputElement | null>;
  readonly errorIdOf: (field: 'amount' | 'outageCost') => string | null;
}

/** As vendas do mês, ou o valor de uma hora, e o que cada queda custa além do tempo parado. */
export function MoneyFields({ id, input, onInput, onTidy, amountRef, costRef, errorIdOf }: Props) {
  const { label, change } = AMOUNT_FIELD[input.moneyKind];
  // Um valor do mês não serve como valor da hora: o campo recomeça vazio e recebe o foco.
  const swap = () => {
    onInput({ ...input, moneyKind: input.moneyKind === 'monthlySales' ? 'perHour' : 'monthlySales', amount: '' });
    amountRef.current?.focus();
  };
  return (
    <>
      <MoneyField
        id={`${id}-valor`}
        label={label}
        value={input.amount}
        onType={(amount) => { onInput({ ...input, amount }); }}
        onTidy={(amount) => { onTidy({ ...input, amount }); }}
        inputRef={amountRef}
        errorId={errorIdOf('amount')}
      >
        <button type="button" onClick={swap} className={`${TEXT_BUTTON} inline-flex items-start leading-snug`}>{change}</button>
      </MoneyField>
      <MoneyField
        id={`${id}-custo`}
        label={COST_FIELD.label}
        value={input.outageCost}
        onType={(outageCost) => { onInput({ ...input, outageCost }); }}
        onTidy={(outageCost) => { onTidy({ ...input, outageCost }); }}
        inputRef={costRef}
        errorId={errorIdOf('outageCost')}
        help={COST_FIELD.help}
      />
    </>
  );
}
