import type { ReactNode } from 'react';
import { isCenteredScreen, type AnyScreenId } from '../../domain/rules/distributor/screens.ts';
import { Icon } from './Icon.tsx';
import type { IconName } from './iconShapes.tsx';
import { screenLayout } from './screenLayout.ts';

interface Props {
  readonly id: AnyScreenId;
  readonly label: string;
  readonly icon: IconName;
  readonly title: string;
  /** Texto depois do título (número, parágrafos, notas). */
  readonly children?: ReactNode;
  /** Gráfico, tabela ou lista ao lado (ou abaixo) do texto. */
  readonly visual?: ReactNode;
  /** Nota abaixo do texto e do visual, na largura toda. */
  readonly footnote?: ReactNode;
}

/** Uma tela da sequência: rótulo com ícone, título focável e o conteúdo (`tela()` da v1). */
export function Screen({ id, label, icon, title, children, visual, footnote }: Props) {
  const layout = screenLayout(id, visual !== undefined);
  const centered = isCenteredScreen(id);
  return (
    <section id={`tela-${id}`} data-screen={id} aria-labelledby={`titulo-${id}`} className={layout.section}>
      <div className={layout.content}>
        <div className={layout.text}>
          <p className={`flex items-center gap-[0.6rem] text-rot font-bold ${centered ? 'justify-center' : ''}`}>
            <Icon name={icon} />
            <span>{label}</span>
          </p>
          <h2
            id={`titulo-${id}`}
            tabIndex={-1}
            className="font-title text-tit font-semibold tracking-[-0.01em] text-balance"
          >
            {title}
          </h2>
          {children}
        </div>
        {visual !== undefined && <div className={layout.visual}>{visual}</div>}
        {footnote !== undefined && <div className={layout.footnote}>{footnote}</div>}
      </div>
    </section>
  );
}
