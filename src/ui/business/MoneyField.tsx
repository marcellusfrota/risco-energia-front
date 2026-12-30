import type { ReactNode, RefObject } from 'react';
import { tidyAmount } from '../../domain/rules/business/input.ts';
import { FIELD } from '../components/formStyles.ts';

interface Props {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onType: (text: string) => void;
  /** O mesmo valor, só que escrito com os pontos: não muda a conta. */
  readonly onTidy: (text: string) => void;
  readonly inputRef: RefObject<HTMLInputElement | null>;
  /** `id` do aviso, quando ele é deste campo. */
  readonly errorId: string | null;
  readonly help?: string;
  /** Um botão no lugar da ajuda. */
  readonly children?: ReactNode;
}

/** Um valor em reais. Ao lado de outro campo, o rótulo, o campo e a ajuda ficam alinhados com os do vizinho. */
export function MoneyField({ id, label, value, onType, onTidy, inputRef, errorId, help, children }: Props) {
  const helpId = help === undefined ? null : `${id}-ajuda`;
  const describedBy = [helpId, errorId].filter((part) => part !== null).join(' ');
  return (
    <div className="row-span-3 grid min-w-0 grid-rows-subgrid gap-1 @min-[38rem]:col-span-4">
      <label htmlFor={id} className="self-end text-rot leading-tight font-bold">
        {label} <span className="sr-only">em reais</span>
      </label>
      <div className="relative">
        <span aria-hidden="true" className="absolute inset-y-0 left-3 flex items-center text-rot text-ink-2">R$</span>
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => { onType(event.target.value); }}
          onBlur={() => { onTidy(tidyAmount(value)); }}
          aria-invalid={errorId === null ? undefined : true}
          aria-describedby={describedBy === '' ? undefined : describedBy}
          className={`${FIELD} w-full pl-10`}
        />
      </div>
      {helpId !== null && <p id={helpId} className="text-note leading-snug text-ink-2">{help}</p>}
      {children}
    </div>
  );
}
