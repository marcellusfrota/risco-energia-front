import type { ReactNode } from 'react';
import { Main } from './Main.tsx';
import { TopBar } from './TopBar.tsx';

/** Barra e conteúdo das telas sem lugar: a inicial, a de espera e a de erro. */
export function PlainPage({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar />
      <Main>{children}</Main>
    </>
  );
}
