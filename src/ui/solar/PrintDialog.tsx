import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { PrintSheet as Sheet } from '../../domain/rules/solar/sheet.ts';
import { PrintSheet } from './PrintSheet.tsx';
import { SOLID_BUTTON, TEXT_BUTTON } from './styles.ts';

interface Props {
  readonly sheet: Sheet;
  readonly onClose: () => void;
}

/**
 * A folha numa janela, para conferir antes de imprimir. O papel recebe uma cópia dela, fora da janela e no fluxo normal da
 * página: conteúdo de janela aberta é cortado na primeira folha em alguns navegadores (`theme/print.css`).
 */
export function PrintDialog({ sheet, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;
    dialog.showModal();
    // Ao dar o foco ao botão do pé, o navegador rola a folha e esconde a marca: volta ao começo.
    dialog.scrollTop = 0;
  }, []);

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={onClose}
        // Tocar fora fecha, onde o navegador sabe; nos outros há "Fechar", Esc e o gesto de voltar.
        closedby="any"
        className="m-auto max-h-[92dvh] w-[min(46rem,94vw)] rounded-card bg-white text-ink backdrop:bg-ink/60"
      >
        <div className="p-[min(1.25rem,5vw)] sm:p-8">
          <PrintSheet sheet={sheet} titleId={titleId} />
        </div>
        <div className="sticky bottom-0 flex flex-wrap items-center gap-x-6 gap-y-1 border-t-2 border-data bg-paper px-[min(1.25rem,5vw)] py-2 sm:px-8">
          <button type="button" onClick={() => { window.print(); }} className={SOLID_BUTTON}>Imprimir</button>
          <button type="button" onClick={() => { dialogRef.current?.close(); }} className={TEXT_BUTTON}>Fechar</button>
        </div>
      </dialog>
      {createPortal(<div data-print-sheet="" className="hidden print:block"><PrintSheet sheet={sheet} /></div>, document.body)}
    </>
  );
}
