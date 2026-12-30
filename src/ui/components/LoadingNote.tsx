import { useEffect } from 'react';
import { useAnnounce } from './LiveAnnouncer.tsx';
import { Note } from './text.tsx';

/** Espera curta dentro da página: o texto na tela e em voz alta, no leitor de tela. */
export function LoadingNote({ children }: { children: string }) {
  const announce = useAnnounce();
  useEffect(() => {
    announce(children);
    return () => { announce(''); };
  }, [announce, children]);
  return <Note>{children}</Note>;
}
