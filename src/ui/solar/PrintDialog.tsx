import { useId } from 'react';
import { createPortal } from 'react-dom';
import type { PrintSheet as Sheet } from '../../domain/rules/solar/sheet.ts';
import { DialogFrame } from './DialogFrame.tsx';
import { PrintSheet } from './PrintSheet.tsx';
import { SOLID_BUTTON } from './styles.ts';

interface Props {
  readonly sheet: Sheet;
  readonly onClose: () => void;
}

/**
 * A folha numa janela, para conferir antes de imprimir. O papel recebe uma cópia dela, fora da janela e no fluxo normal da
 * página: conteúdo de janela aberta é cortado na primeira folha em alguns navegadores (`theme/print.css`).
 */
export function PrintDialog({ sheet, onClose }: Props) {
  const titleId = useId();
  return (
    <>
      <DialogFrame
        titleId={titleId}
        className="m-auto max-h-[92dvh] w-[min(46rem,94vw)]"
        onClose={onClose}
        action={<button type="button" onClick={() => { window.print(); }} className={SOLID_BUTTON}>Imprimir</button>}
      >
        <PrintSheet sheet={sheet} titleId={titleId} />
      </DialogFrame>
      {createPortal(<div data-print-sheet="" className="hidden print:block"><PrintSheet sheet={sheet} /></div>, document.body)}
    </>
  );
}
