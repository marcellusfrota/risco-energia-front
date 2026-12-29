import { formatDate } from '../../format/dates.ts';
import { formatDecimal, formatInteger } from '../../format/numbers.ts';
import type { ApplianceUsage } from '../../models/appliance.ts';
import type { Draft } from './draft.ts';
import { type Amount, billAmounts, type Fact } from './facts.ts';
import type { Item } from './items.ts';
import { itemConsumption } from './labels.ts';
import type { SolarPlace, SolarReport } from './report.ts';
import type { Settings } from './settings.ts';
import { CHEMISTRIES, CONNECTIONS, MAXIMUM_NOTE, MODES } from './texts.ts';
import type { Warning } from './warnings.ts';

/** Um aparelho como vai para o papel. */
export interface SheetItem {
  readonly id: string;
  readonly name: string;
  readonly model: string | null;
  readonly detail: string;
  readonly consumption: string;
}

/** O conteúdo da folha impressa, já em frases. */
export interface PrintSheet {
  /** "Fortaleza (CE), 29/12/2026"; sem cidade, só a data. */
  readonly subtitle: string;
  readonly items: readonly SheetItem[];
  readonly consumption: string;
  /** O gasto de hoje; vazio sem preço. */
  readonly amounts: readonly Amount[];
  /** De onde veio o preço e, quando ele venceu, o aviso. */
  readonly price: readonly string[];
  /** O sistema do modo escolhido; nulo sem cidade. */
  readonly system: { readonly title: string; readonly facts: readonly Fact[]; readonly notes: readonly string[] } | null;
  readonly warnings: readonly Warning[];
}

const USE_PHRASES: Readonly<Record<ApplianceUsage, readonly [one: string, many: string]>> = {
  always: ['hora por dia', 'horas por dia'],
  hours: ['hora por dia', 'horas por dia'],
  minutes: ['minuto por dia', 'minutos por dia'],
  washes: ['lavagem por semana', 'lavagens por semana'],
};

/** Em português, abaixo de 2 o singular vale também para os quebrados: "1,5 hora". */
const agree = (n: number, [one, many]: readonly [string, string]) => (n < 2 ? one : many);

function describeUse({ usage, use, allDay }: Item): string {
  return allDay ? 'o dia todo' : `${formatDecimal(use)} ${agree(use, USE_PHRASES[usage])}`;
}

export function sheetItem(item: Item): SheetItem {
  const { id, name, model, quantity, watts, inOutage, maximum } = item;
  const units = `${formatInteger(quantity)} ${agree(quantity, ['unidade', 'unidades'])}`;
  const detail = [
    `${units} de ${formatInteger(watts)} W, ${describeUse(item)}.`,
    ...(inOutage ? ['Fica ligado sem luz.'] : []),
    ...(maximum ? [MAXIMUM_NOTE] : []),
  ].join(' ');
  return { id, name, model, detail, consumption: itemConsumption(item) };
}

const nameOf = <Id>(options: readonly { readonly id: Id; readonly name: string }[], id: Id) =>
  options.find((option) => option.id === id)?.name ?? '';

/** O que o instalador precisa saber dos ajustes e que as frases do sistema não dizem. */
function settingsNote({ mode, chemistry, connection }: Settings): string {
  const battery = `Conta feita para bateria de ${nameOf(CHEMISTRIES, chemistry).toLowerCase()}`;
  return mode === 'grid' ? `${battery} e ligação ${nameOf(CONNECTIONS, connection).toLowerCase()}.` : `${battery}.`;
}

interface Known {
  readonly draft: Draft;
  readonly items: readonly Item[];
  readonly place: SolarPlace | null;
  readonly report: SolarReport;
}

/** `today` é o dia no aparelho da pessoa, em ISO. */
export function printSheet({ draft: { settings }, items, place, report }: Known, today: string): PrintSheet {
  const { result, price, facts, billNote, outage, warnings } = report;
  const date = formatDate(today);
  const present = (texts: readonly (string | null)[]) => texts.filter((text) => text !== null);
  return {
    subtitle: place === null ? date : `${place.label}, ${date}`,
    items: items.map(sheetItem),
    consumption: `${formatInteger(result?.monthlyKwh ?? 0)} kWh por mês`,
    amounts: billAmounts(result?.bill ?? null),
    price: present([price.sentence, price.warning]),
    system: facts.length === 0 ? null : {
      title: nameOf(MODES, settings.mode),
      facts,
      notes: present([billNote, outage, settingsNote(settings)]),
    },
    warnings,
  };
}
