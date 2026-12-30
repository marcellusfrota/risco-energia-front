import type { ReactNode } from 'react';
import { CHANCE_AREA } from '../../domain/rules/restoration/texts.ts';

/** O cartão da conta. Os de dentro se arrumam pela largura dele, e não pela da tela. */
export function ChanceBox({ busy = false, children }: { busy?: boolean; children: ReactNode }) {
  return (
    <section
      aria-label={CHANCE_AREA}
      aria-busy={busy || undefined}
      className="min-w-0 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere"
    >
      {/* A lista de cidades abre por cima do que vem depois. */}
      <div className="@container relative z-10">{children}</div>
    </section>
  );
}
