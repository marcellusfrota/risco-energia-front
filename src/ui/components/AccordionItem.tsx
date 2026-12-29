import { useId, useState, type ReactNode } from 'react';

interface Props {
  readonly question: string;
  /** Resposta, mostrada só com o item aberto. */
  readonly children: ReactNode;
}

/**
 * Um item de acordeão (padrão "Accordion" do WAI-ARIA): o título leva um botão que abre e fecha a
 * resposta. Fechada, a resposta continua no HTML, para buscadores, e sai da leitura de tela.
 */
export function AccordionItem({ question, children }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const buttonId = `${id}-pergunta`;
  const panelId = `${id}-resposta`;
  return (
    <div className="border-b border-line">
      <h3 className="font-title text-[1.5rem] leading-[1.2] font-semibold">
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => { setOpen((value) => !value); }}
          className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-start"
        >
          <span className="wrap-anywhere">{question}</span>
          <span aria-hidden="true" className="shrink-0 font-sans text-[1.75rem] leading-none text-ink-2">
            {open ? '−' : '+'}
          </span>
        </button>
      </h3>
      <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!open} className="pb-6">
        {/* A resposta vai até a mesma borda da pergunta, sem o limite que o texto tem no resto da tela. */}
        <div className="grid gap-3 [&_:is(p,ul,ol)]:max-w-none!">{children}</div>
      </div>
    </div>
  );
}
