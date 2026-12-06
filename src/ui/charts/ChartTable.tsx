import type { ReactNode } from 'react';

/** "Ver como tabela": os mesmos valores do gráfico, para quem não enxerga ou prefere ler. */
export function ChartTable({ children }: { children: ReactNode }) {
  return (
    <details>
      <summary className="flex min-h-11 cursor-pointer items-center text-note font-bold text-data">
        Ver como tabela
      </summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}

export const NUM = 'text-end';
export const SCALE_TEXT = 'fill-ink-2 text-[14px]';
export const HIGHLIGHT_TEXT = 'fill-ink text-[16px] font-bold';
