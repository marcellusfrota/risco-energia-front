import { useCallback, useId, useRef } from 'react';
import type { MenuId } from '../../domain/rules/menu.ts';
import { Icon } from '../components/Icon.tsx';
import { useDismiss } from '../hooks/useDismiss.ts';
import { MenuPanel } from './MenuPanel.tsx';
import { useMenuState } from './MenuState.tsx';

/** O menu da janela estreita: um botão que abre os itens abaixo da barra. */
export function MenuDrawer({ current }: { current: MenuId | undefined }) {
  const { open, setOpen } = useMenuState();
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const focusButton = useCallback(() => { buttonRef.current?.focus(); }, []);
  const dismiss = useCallback((byEscape: boolean) => {
    setOpen(false);
    if (byEscape) focusButton();
  }, [setOpen, focusButton]);
  // Com o menu aberto, o título da página fica atrás dele: o foco volta para o botão.
  useDismiss(wrapperRef, open, { onDismiss: dismiss, onFocusTaken: focusButton });

  return (
    <>
      {/* Escurece a página atrás do menu, que não rola por baixo; o cursor de clique faz o toque fora valer também no iPhone. */}
      {open && <div aria-hidden="true" className="absolute inset-x-0 top-full h-svh cursor-pointer touch-pinch-zoom bg-ink/40" />}
      <div ref={wrapperRef}>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => { setOpen(!open); }}
          className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full text-rot font-bold text-ink hover:bg-track sm:px-3"
        >
          <Icon name={open ? 'fechar' : 'menu'} className="size-7" />
          <span className="max-sm:sr-only">Menu</span>
        </button>
        {open && <MenuPanel id={panelId} current={current} onPick={() => { setOpen(false); }} />}
      </div>
    </>
  );
}
