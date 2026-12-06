import { type RefObject, useCallback, useEffect, useState } from 'react';
import { useMediaQuery } from './viewport.ts';

export interface CarouselState {
  /** Tudo cabe na largura: sem setas. */
  readonly fits: boolean;
  readonly atStart: boolean;
  readonly atEnd: boolean;
  readonly scroll: (direction: -1 | 1) => void;
}

/** Setas do carrossel: sem rotação automática; rola quase uma largura por clique. */
export function useCarousel(listRef: RefObject<HTMLElement | null>): CarouselState {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [state, setState] = useState({ fits: true, atStart: true, atEnd: true });

  const update = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const overflow = list.scrollWidth - list.clientWidth;
    setState({ fits: overflow <= 1, atStart: list.scrollLeft <= 1, atEnd: list.scrollLeft >= overflow - 1 });
  }, [listRef]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    update();
    list.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => {
      list.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [listRef, update]);

  const scroll = (direction: -1 | 1) => {
    const list = listRef.current;
    if (!list) return;
    list.scrollBy({ left: direction * list.clientWidth * 0.9, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return { ...state, scroll };
}
