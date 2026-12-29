import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import { BATTERY_KWH, OUTAGE_HOURS, PANEL_WATTS } from '../../domain/rules/solar/limits.ts';
import type { Chemistry, Settings } from '../../domain/rules/solar/settings.ts';
import { CONNECTIONS } from '../../domain/rules/solar/texts.ts';
import { AccordionItem } from '../components/AccordionItem.tsx';
import { NumberField } from './NumberField.tsx';
import { RadioGroup } from './RadioGroup.tsx';

const CHEMISTRIES: readonly { readonly id: Chemistry; readonly name: string }[] = [
  { id: 'lithium', name: 'Lítio' },
  { id: 'lead', name: 'Chumbo' },
];

interface Props {
  readonly settings: Settings;
  readonly dispatch: (action: DraftAction) => void;
}

/** O que muda o tamanho do sistema, para quem já sabe o que vai comprar. Fechado por padrão. */
export function SettingsPanel({ settings, dispatch }: Props) {
  const change = (next: Partial<Settings>) => { dispatch({ type: 'settings', change: next }); };
  const withGrid = settings.mode === 'grid';
  return (
    <div className="border-t border-line">
      <AccordionItem question="Ajustes">
        <div className="grid gap-5">
          <NumberField
            label="Potência de cada painel, em W"
            digits={0}
            range={PANEL_WATTS}
            value={settings.panelWatts}
            onChange={(panelWatts) => { change({ panelWatts }); }}
          />
          <RadioGroup
            legend="Tipo de bateria" options={CHEMISTRIES} value={settings.chemistry}
            onChange={(chemistry) => { change({ chemistry }); }}
          />
          <NumberField
            label="Energia de cada bateria, em kWh"
            help="Para achar: tensão (V) vezes corrente (Ah), dividido por 1.000. Uma de 12 V e 100 Ah guarda 1,2 kWh."
            range={BATTERY_KWH}
            value={settings.batteryKwh}
            onChange={(batteryKwh) => { change({ batteryKwh }); }}
          />
          {withGrid && (
            <>
              <NumberField
                optional
                label="Horas sem luz que você quer aguentar"
                help="Em branco, vale o tempo que a luz costuma faltar na sua cidade."
                range={OUTAGE_HOURS}
                value={settings.outageHours}
                onChange={(outageHours) => { change({ outageHours }); }}
              />
              <RadioGroup
                legend="Ligação da casa" options={CONNECTIONS} value={settings.connection}
                help="Está na sua conta de luz. Muda o valor mínimo que se paga todo mês."
                onChange={(connection) => { change({ connection }); }}
              />
            </>
          )}
        </div>
      </AccordionItem>
    </div>
  );
}
