import { INDEPENDENCE } from '../../domain/rules/independence.ts';
import type { PrintSheet as Sheet } from '../../domain/rules/solar/sheet.ts';
import { SHEET_ADDRESS, SHEET_TITLE } from '../../domain/rules/solar/texts.ts';
import { Icon } from '../components/Icon.tsx';
import { BillAmounts } from './BillAmounts.tsx';
import { FactList } from './FactList.tsx';
import { SUBHEADING } from './styles.ts';
import { WarningList } from './WarningList.tsx';

interface Props {
  readonly sheet: Sheet;
  /** `id` do título, que dá nome à janela. A cópia que vai para o papel não tem. */
  readonly titleId?: string;
}

/** A folha com a lista de aparelhos e o resultado, igual na janela e no papel. */
export function PrintSheet({ sheet: { subtitle, items, consumption, amounts, price, system, warnings }, titleId }: Props) {
  return (
    <div className="grid gap-5 text-rot wrap-anywhere">
      <div className="grid gap-1 border-b-2 border-ink pb-4">
        <div className="flex flex-wrap items-center justify-between gap-x-6">
          <p className="flex items-center gap-[0.35rem] font-title text-[1.5rem] leading-[1.2] font-bold">
            <Icon name="lampada" className="size-[1.15em] [&_.fill-sun]:opacity-100" />
            <span>Luzômetro</span>
          </p>
          <p className="text-note font-bold">{SHEET_ADDRESS}</p>
        </div>
        <p className="text-note text-ink-2">{INDEPENDENCE}</p>
      </div>
      <div className="grid gap-1">
        <h1 {...(titleId !== undefined && { id: titleId })} className="font-title text-[1.75rem] leading-[1.2] font-semibold text-balance">{SHEET_TITLE}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="grid gap-1">
        <h2 className={SUBHEADING}>Aparelhos</h2>
        <ul aria-label="Aparelhos">
          {items.map(({ id, name, model, detail, consumption: kwh }) => (
            <li key={id} className="flex flex-wrap justify-between gap-x-6 border-b border-line py-2 break-inside-avoid">
              <span className="font-bold">{model === null ? name : `${name} (${model})`}</span>
              <span>{kwh}</span>
              <span className="basis-full text-note text-ink-2">{detail}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-3 break-inside-avoid">
        <h2 className={SUBHEADING}>Hoje, sem energia solar</h2>
        <p>Consumo: <strong>{consumption}</strong></p>
        <BillAmounts amounts={amounts} />
        {price.map((text) => <p key={text} className="text-note text-ink-2">{text}</p>)}
      </div>
      {system !== null && (
        <div className="grid gap-3 break-inside-avoid">
          <h2 className={SUBHEADING}>{system.title}</h2>
          <FactList facts={system.facts} />
          {system.notes.map((text) => <p key={text}>{text}</p>)}
        </div>
      )}
      <WarningList warnings={warnings} withLinks={false} />
    </div>
  );
}
