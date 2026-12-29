import { useEffect, useRef } from 'react';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';

/** Espera a pessoa parar de mexer: sem isto, o leitor de tela falaria a cada tecla. */
const PAUSE = 1200;

/** Lê o resultado novo para quem usa leitor de tela, uma vez, depois da última mudança. */
export function useAnnounceSummary(parts: readonly string[]) {
  const announce = useAnnounce();
  const text = parts.join(', ');
  const spoken = useRef(text);
  useEffect(() => {
    if (spoken.current === text) return;
    const timer = window.setTimeout(() => {
      spoken.current = text;
      announce(text === '' ? '' : `Resultado: ${text}.`);
    }, PAUSE);
    return () => { window.clearTimeout(timer); };
  }, [text, announce]);
}
