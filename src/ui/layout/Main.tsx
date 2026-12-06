import type { ReactNode } from 'react';

/** Conteúdo principal: alvo do "Pular para o conteúdo". */
export function Main({ children }: { children: ReactNode }) {
  return (
    <main id="conteudo" tabIndex={-1}>
      {children}
    </main>
  );
}
