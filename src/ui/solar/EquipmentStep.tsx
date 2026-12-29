import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import { BATTERY_TEXTS, CONNECTION_TEXTS, PANEL_TEXTS } from '../../domain/rules/solar/equipmentTexts.ts';
import { BATTERY_KWH, OUTAGE_HOURS, PANEL_WATTS } from '../../domain/rules/solar/limits.ts';
import type { Settings } from '../../domain/rules/solar/settings.ts';
import { CHEMISTRIES, CONNECTIONS } from '../../domain/rules/solar/texts.ts';
import { EquipmentGroup } from './EquipmentGroup.tsx';
import { NumberField } from './NumberField.tsx';
import { RadioGroup } from './RadioGroup.tsx';

interface Props {
  readonly settings: Settings;
  /** O que vale com o campo das horas sem luz em branco. */
  readonly blankHours: string;
  readonly dispatch: (action: DraftAction) => void;
}

/** O painel solar, a bateria e a ligação da casa, já preenchidos; muda quem sabe o que vai comprar. */
export function EquipmentStep({ settings, blankHours, dispatch }: Props) {
  const change = (next: Partial<Settings>) => { dispatch({ type: 'settings', change: next }); };
  const withGrid = settings.mode === 'grid';
  return (
    <>
      <EquipmentGroup icon="solar" title={PANEL_TEXTS.title} text={PANEL_TEXTS.text}>
        <NumberField
          label={PANEL_TEXTS.watts} help={PANEL_TEXTS.wattsHelp} digits={0} range={PANEL_WATTS} value={settings.panelWatts}
          onChange={(panelWatts) => { change({ panelWatts }); }}
        />
      </EquipmentGroup>
      <EquipmentGroup icon="bateria" title={BATTERY_TEXTS.title} text={BATTERY_TEXTS.text[settings.mode]}>
        <RadioGroup
          legend={BATTERY_TEXTS.chemistry} options={CHEMISTRIES} value={settings.chemistry}
          onChange={(chemistry) => { change({ chemistry }); }}
        />
        <NumberField
          label={BATTERY_TEXTS.size} help={BATTERY_TEXTS.sizeHelp} range={BATTERY_KWH} value={settings.batteryKwh}
          onChange={(batteryKwh) => { change({ batteryKwh }); }}
        />
        {withGrid && (
          <NumberField
            optional
            label={BATTERY_TEXTS.hours} help={blankHours} range={OUTAGE_HOURS} value={settings.outageHours}
            onChange={(outageHours) => { change({ outageHours }); }}
          />
        )}
      </EquipmentGroup>
      {withGrid && (
        <EquipmentGroup icon="poste" title={CONNECTION_TEXTS.title} text={CONNECTION_TEXTS.text}>
          <RadioGroup
            legend={CONNECTION_TEXTS.type} options={CONNECTIONS} value={settings.connection}
            onChange={(connection) => { change({ connection }); }}
          />
        </EquipmentGroup>
      )}
    </>
  );
}
