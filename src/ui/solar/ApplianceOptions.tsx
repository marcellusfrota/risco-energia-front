import { useRef, useState } from 'react';
import type { ApplianceType } from '../../domain/models/appliance.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import { hasAllDayChoice, type Item } from '../../domain/rules/solar/items.ts';
import { ALL_DAY, IN_OUTAGE } from '../../domain/rules/solar/texts.ts';
import { Icon } from '../components/Icon.tsx';
import { ModelPicker } from './ModelPicker.tsx';
import { SwitchField } from './SwitchField.tsx';

interface Props {
  readonly item: Item;
  readonly type: ApplianceType | null;
  readonly dispatch: (action: DraftAction) => void;
}

/**
 * Pela largura do cartão. No celular, três colunas, sempre as mesmas: a opção que o aparelho não tem deixa o lugar dela
 * vazio. Com letra grande, uma opção por linha; em tela larga, todas na mesma linha.
 */
const FOOTER =
  'grid gap-x-2 border-t border-line bg-paper px-[min(0.75rem,3vw)] py-2 @min-[14rem]:grid-cols-3 ' +
  '@min-[39.5rem]:flex @min-[39.5rem]:flex-wrap @min-[39.5rem]:items-center @min-[39.5rem]:justify-end ' +
  '@min-[39.5rem]:gap-x-6 @min-[39.5rem]:px-4 @min-[39.5rem]:py-1';
const MODEL_BUTTON =
  'flex min-h-12 cursor-pointer items-center gap-3 text-start text-note leading-tight font-bold text-data underline ' +
  'underline-offset-[0.18em] hover:text-data-dark @min-[14rem]:flex-col @min-[14rem]:gap-1 @min-[14rem]:text-center ' +
  '@min-[39.5rem]:mr-auto @min-[39.5rem]:flex-row @min-[39.5rem]:gap-2 @min-[39.5rem]:text-rot';

/**
 * O pé do cartão do aparelho: "Sei o modelo", "Ligado o dia todo" e "Fica ligado sem luz". A lista de modelos só é baixada
 * quando a pessoa abre a busca, que ocupa a largura toda embaixo das opções.
 */
export function ApplianceOptions({ item, type, dispatch }: Props) {
  const { id, name, model } = item;
  const [searching, setSearching] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const group = type?.group ?? null;
  const modelLabel = model === null ? 'Sei o modelo' : 'Trocar modelo';
  return (
    <div className={FOOTER}>
      {group !== null && (
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={searching}
          onClick={() => { setSearching((value) => !value); }}
          className={MODEL_BUTTON}
        >
          <Icon name="buscar" className="mx-[10px] size-[26px] flex-none @min-[14rem]:mx-0" />
          {searching ? 'Fechar a busca' : modelLabel}
          <span className="sr-only">: {name}</span>
        </button>
      )}
      {hasAllDayChoice(item) && (
        <SwitchField
          label={ALL_DAY} checked={item.allDay} className="@min-[14rem]:col-start-2"
          onChange={(value) => { dispatch({ type: 'allDay', id, value }); }}
        />
      )}
      <SwitchField
        label={IN_OUTAGE} checked={item.inOutage} className="@min-[14rem]:col-start-3"
        onChange={(value) => { dispatch({ type: 'inOutage', id, value }); }}
      />
      {searching && type !== null && group !== null && (
        <div className="col-span-full py-2 @min-[39.5rem]:basis-full">
          <ModelPicker
            group={group}
            canReset={model !== null}
            onChoose={(chosen, unit) => {
              dispatch({ type: 'model', id, model: chosen, unit, appliance: type });
              setSearching(false);
              // A busca some: o foco volta para o botão que a abriu.
              toggleRef.current?.focus();
            }}
          />
        </div>
      )}
    </div>
  );
}
