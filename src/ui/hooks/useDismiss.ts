import { useEffect, type RefObject } from 'react';

interface Handlers {
  /** No Esc (com `true`), no clique fora e quando a pessoa leva o foco para fora. */
  readonly onDismiss: (byEscape: boolean) => void;
  /** A página pôs o foco lá fora (no título, ao carregar): ninguém saiu do menu. */
  readonly onFocusTaken: () => void;
}

/** Enquanto `active`, avisa quando a pessoa sai de dentro de `ref` ou quando a página lhe tira o foco. */
export function useDismiss(ref: RefObject<HTMLElement | null>, active: boolean, { onDismiss, onFocusTaken }: Handlers): void {
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss(true);
    };
    const inside = (target: EventTarget | null) => target instanceof Node && ref.current?.contains(target) === true;
    const onClick = (event: MouseEvent) => {
      if (!inside(event.target)) onDismiss(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (inside(event.target)) return;
      if (inside(event.relatedTarget)) onDismiss(false);
      else onFocusTaken();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClick);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClick);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [ref, active, onDismiss, onFocusTaken]);
}
