import { useState } from 'react';
import type { PrintSheet } from '../../domain/rules/solar/sheet.ts';
import { Icon } from '../components/Icon.tsx';
import { PrintDialog } from './PrintDialog.tsx';
import { SOLID_BUTTON } from './styles.ts';

/** "Imprimir lista": abre a folha para conferir; daí ela vai para a impressora ou vira PDF. */
export function PrintButton({ sheet }: { sheet: PrintSheet }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => { setOpen(true); }} className={`${SOLID_BUTTON} inline-flex items-center gap-2 justify-self-start`}>
        <Icon name="imprimir" className="size-6" />
        Imprimir lista
      </button>
      {open && <PrintDialog sheet={sheet} onClose={() => { setOpen(false); }} />}
    </>
  );
}
