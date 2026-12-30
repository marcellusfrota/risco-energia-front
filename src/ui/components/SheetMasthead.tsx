import { INDEPENDENCE } from '../../domain/rules/independence.ts';
import { Icon } from './Icon.tsx';

/** O alto de uma folha para imprimir: a marca, de onde ela veio e quem faz. */
export function SheetMasthead({ address }: { address: string }) {
  return (
    <div className="grid gap-1 border-b-2 border-ink pb-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <p className="flex items-center gap-[0.35rem] font-title text-[1.5rem] leading-[1.2] font-bold">
          <Icon name="lampada" className="size-[1.15em] [&_.fill-sun]:opacity-100" />
          <span>Luzômetro</span>
        </p>
        <p className="text-note font-bold">{address}</p>
      </div>
      <p className="text-note text-ink-2">{INDEPENDENCE}</p>
    </div>
  );
}
