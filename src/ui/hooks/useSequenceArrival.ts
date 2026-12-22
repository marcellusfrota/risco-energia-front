import { useEffect, useRef } from 'react';
import type { AnyScreenId } from '../../domain/rules/distributor/screens.ts';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { goToScreen } from '../pages/goToScreen.ts';

interface Arrival {
  readonly navigationId: number;
  /** Tela pedida no endereço; nula para começar do topo. */
  readonly target: AnyScreenId | null;
  readonly first: AnyScreenId;
  /** Foco no título (depois de uma navegação; não na primeira carga da página). */
  readonly moveFocus: boolean;
  /** Aviso ao leitor de tela na chegada à sequência. */
  readonly announcement: string;
}

/**
 * Chegada a uma sequência e trocas de tela dentro dela, uma vez por navegação (o modo estrito do
 * React roda o efeito duas vezes na montagem). Na chegada, vai à tela pedida ou ao topo e avisa o
 * leitor de tela; depois, só rola até a tela nova.
 */
export function useSequenceArrival({ navigationId, target, first, moveFocus, announcement }: Arrival): void {
  const announce = useAnnounce();
  const handled = useRef<number | null>(null);
  useEffect(() => {
    if (handled.current === navigationId) return;
    const arriving = handled.current === null;
    handled.current = navigationId;
    if (!arriving) {
      if (target) goToScreen(target);
      return;
    }
    if (target) goToScreen(target, { smooth: false, focus: moveFocus });
    else {
      window.scrollTo(0, 0);
      if (moveFocus) document.getElementById(`titulo-${first}`)?.focus({ preventScroll: true });
    }
    announce(announcement);
  }, [navigationId, target, moveFocus, first, announce, announcement]);
}
