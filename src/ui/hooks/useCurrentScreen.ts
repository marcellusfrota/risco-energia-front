import { type RefObject, useEffect, useState } from 'react';
import { placeHash } from '../../domain/rules/addresses.ts';
import { isScreenId, type ScreenId } from '../../domain/rules/screens.ts';

/**
 * Tela atual: a que cruza a faixa do meio da janela. O endereço acompanha (`&tela=`) com
 * `replaceState`, que não cria histórico nem dispara `hashchange`.
 */
export function useCurrentScreen(
  containerRef: RefObject<HTMLElement | null>,
  code: string,
  initial: ScreenId,
): ScreenId {
  const [current, setCurrent] = useState(initial);

  useEffect(() => {
    window.history.replaceState(null, '', placeHash(code, current));
  }, [code, current]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target instanceof HTMLElement ? (entry.target.dataset.screen ?? null) : null;
          if (entry.isIntersecting && isScreenId(id)) setCurrent(id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const section of container.querySelectorAll('section[data-screen]')) observer.observe(section);
    return () => {
      observer.disconnect();
    };
  }, [containerRef]);

  return current;
}
