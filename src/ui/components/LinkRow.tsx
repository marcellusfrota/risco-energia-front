import type { ReactNode } from 'react';

/** Caminhos do fim de uma parte: os botões lado a lado, enquanto cabem. `centered`: nas telas de texto centralizado. */
export function LinkRow({ children, centered = false }: { children: ReactNode; centered?: boolean }) {
  return <div className={`flex flex-wrap items-center gap-x-4 gap-y-3 ${centered ? 'justify-center' : ''}`}>{children}</div>;
}
