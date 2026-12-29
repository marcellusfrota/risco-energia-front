import { useEffect, type RefObject } from 'react';

/**
 * Enquanto `active`, chama `onDismiss` no Esc (com `true`), no clique fora de `ref` e quando o foco sai de
 * dentro dele. O foco que a página põe no título ao carregar não conta: ninguém saiu do menu.
 */
export function useDismiss(ref: RefObject<HTMLElement | null>, active: boolean, onDismiss: (byEscape: boolean) => void): void {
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
      if (inside(event.relatedTarget) && !inside(event.target)) onDismiss(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClick);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClick);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [ref, active, onDismiss]);
}
