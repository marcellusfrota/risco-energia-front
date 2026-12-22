import type { ReactNode } from 'react';

/**
 * "Ver como tabela": os mesmos valores do gráfico, para quem não enxerga ou prefere ler. As células
 * não quebram linha; a tabela larga rola dentro da própria área (com foco pelo teclado), sem
 * empurrar a página para o lado no celular. `label` dá nome a essa área. A contenção da largura
 * (`contain: inline-size`) impede que a tabela alargue a figura que a contém: sem ela, a figura,
 * item de grade, cresce até a largura mínima da tabela e a rolagem própria não chega a acontecer.
 */
export function ChartTable({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details>
      <summary className="flex min-h-11 cursor-pointer items-center text-note font-bold text-data">
        Ver como tabela
      </summary>
      <div role="region" tabIndex={0} aria-label={label} className="mt-2 overflow-x-auto contain-inline-size">
        {children}
      </div>
    </details>
  );
}

export const NUM = 'text-end';
export const SCALE_TEXT = 'fill-ink-2 text-[14px]';
export const HIGHLIGHT_TEXT = 'fill-ink text-[16px] font-bold';
