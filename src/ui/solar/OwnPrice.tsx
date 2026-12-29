import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import { PRICE } from '../../domain/rules/solar/limits.ts';
import { OWN_PRICE_HELP } from '../../domain/rules/solar/texts.ts';
import { Icon } from '../components/Icon.tsx';
import { NumberField } from './NumberField.tsx';
import { OUTLINE_BUTTON } from './styles.ts';

interface Props {
  readonly value: number | null;
  readonly dispatch: (action: DraftAction) => void;
  /** O que fica ao lado do botão, à direita; no celular, embaixo. */
  readonly children: ReactNode;
}

/** Troca o preço da ANEEL pelo da conta de luz da pessoa, que já traz os impostos. */
export function OwnPrice({ value, dispatch, children }: Props) {
  const [typing, setTyping] = useState(value !== null);
  const areaRef = useRef<HTMLDivElement>(null);
  const toggled = useRef(false);

  // O botão tocado dá lugar ao campo, e o contrário: o foco vai para o que ficou.
  useEffect(() => {
    if (!toggled.current) return;
    toggled.current = false;
    areaRef.current?.querySelector<HTMLElement>('input, button')?.focus();
  }, [typing]);

  const toggle = (next: boolean) => {
    toggled.current = true;
    setTyping(next);
  };

  return (
    <div ref={areaRef} className="grid gap-3">
      {typing && (
        <NumberField
          optional
          label="Preço do kWh na sua conta"
          help={OWN_PRICE_HELP}
          digits={5}
          range={PRICE}
          value={value}
          onChange={(price) => { dispatch({ type: 'ownPrice', value: price }); }}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-rot">
        {typing ? (
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'ownPrice', value: null });
              toggle(false);
            }}
            className={OUTLINE_BUTTON}
          >
            <Icon name="trocar" className="size-5" />
            Voltar ao preço da ANEEL
          </button>
        ) : (
          <button type="button" onClick={() => { toggle(true); }} className={OUTLINE_BUTTON}>
            <Icon name="lapis" className="size-5" />
            Usar o preço da minha conta
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
