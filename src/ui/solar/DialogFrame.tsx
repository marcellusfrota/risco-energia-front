import { type ReactNode, useEffect, useRef } from 'react';
import { SOLID_BUTTON, TEXT_BUTTON } from './styles.ts';

interface Props {
  /** `id` do título que está em `children`: dá nome à janela. */
  readonly titleId: string;
  /** Largura, altura máxima e lugar na tela. */
  readonly className: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
  /** A ação principal, no pé, antes de "Fechar". Sem ela, "Fechar" é o botão cheio. */
  readonly action?: ReactNode;
}

const SIDES = 'px-[min(1.25rem,5vw)] sm:px-8';

/** Janela por cima da página, com o conteúdo que rola e os botões no pé, sempre à vista. Quem abre a monta; ao fechar, sai da página. */
export function DialogFrame({ titleId, className, onClose, children, action }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;
    dialog.showModal();
    // Ao dar o foco ao botão do pé, o navegador rola a janela e esconde o começo: volta a ele.
    dialog.scrollTop = 0;
    // Com o foco num campo do conteúdo, ele precisa estar à vista, acima do pé.
    if (contentRef.current?.contains(document.activeElement)) document.activeElement?.scrollIntoView({ block: 'nearest' });
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      // Tocar fora fecha, onde o navegador sabe; nos outros há "Fechar", Esc e o gesto de voltar.
      closedby="any"
      className={`scroll-pb-20 rounded-card bg-white text-ink backdrop:bg-ink/60 ${className}`}
    >
      <div ref={contentRef} className={`py-[min(1.25rem,5vw)] sm:py-8 ${SIDES}`}>{children}</div>
      <div className={`sticky bottom-0 flex flex-wrap items-center gap-x-6 gap-y-1 border-t-2 border-data bg-paper py-2 ${SIDES}`}>
        {action}
        <button type="button" onClick={() => { dialogRef.current?.close(); }} className={action === undefined ? SOLID_BUTTON : TEXT_BUTTON}>
          Fechar
        </button>
      </div>
    </dialog>
  );
}
