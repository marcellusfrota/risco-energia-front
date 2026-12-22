import { type RefObject, useEffect, useState } from 'react';
import type { AnyScreenId } from '../../domain/rules/distributor/screens.ts';

/**
 * Tela atual: a que cruza a faixa do meio da janela. O endereço acompanha (`&tela=`) com
 * `replaceState`, que não cria histórico nem dispara `hashchange`. `isId` diz quais ids são desta
 * sequência; `hashOf`, o endereço de cada tela.
 */
export function useCurrentScreen<T extends AnyScreenId>(
  containerRef: RefObject<HTMLElement | null>,
  initial: T,
  isId: (value: string | null) => value is T,
  hashOf: (id: T) => string,
): T {
  const [current, setCurrent] = useState(initial);
  const hash = hashOf(current);

  useEffect(() => {
    window.history.replaceState(null, '', hash);
  }, [hash]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target instanceof HTMLElement ? (entry.target.dataset.screen ?? null) : null;
          if (entry.isIntersecting && isId(id)) setCurrent(id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const section of container.querySelectorAll('section[data-screen]')) observer.observe(section);
    return () => {
      observer.disconnect();
    };
  }, [containerRef, isId]);

  return current;
}
