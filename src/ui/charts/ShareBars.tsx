import { useId } from 'react';
import { formatShare } from '../../domain/format/numbers.ts';

export interface ShareItem {
  readonly key: string;
  readonly label: string;
  readonly share: number;
  /** Valor já escrito, onde o arredondamento tem regra própria. */
  readonly text?: string;
}

/** Parcelas com o valor escrito e uma barra de apoio (a barra só repete o número, que já é a tabela). */
export function ShareBars({ caption, items }: { caption: string; items: readonly ShareItem[] }) {
  const id = useId();
  return (
    <figure aria-labelledby={id} className="grid gap-3">
      <figcaption id={id} className="text-rot font-bold">{caption}</figcaption>
      <ul className="grid gap-4">
        {items.map((item) => (
          <li key={item.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-[0.3rem]">
            <span className="font-bold">{item.label}</span>
            <span className="font-title text-[1.35rem] font-bold">{item.text ?? formatShare(item.share)}</span>
            <span aria-hidden="true" className="col-span-full h-[0.6rem] overflow-hidden rounded-full bg-track">
              <span
                className="block h-full rounded-full bg-data forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none"
                style={{ inlineSize: `${Math.max(0, Math.min(1, item.share)) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
