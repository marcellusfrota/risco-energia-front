import { useEffect, useRef } from 'react';
import { screenNames, screenOrder, type ScreenId } from '../../domain/rules/screens.ts';
import { placeLabel } from '../../domain/rules/states.ts';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { useCurrentScreen } from '../hooks/useCurrentScreen.ts';
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { Main } from '../layout/Main.tsx';
import { ProgressNav } from '../layout/ProgressNav.tsx';
import { TopBar } from '../layout/TopBar.tsx';
import type { SequenceData } from '../screens/sequenceData.ts';
import { goToScreen } from './goToScreen.ts';
import { SequenceScreen } from './SequenceScreen.tsx';

export interface SequenceProps {
  readonly data: SequenceData;
  readonly screen: ScreenId | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/**
 * As telas de um lugar, com a barra e o progresso (`mostrarSequencia` da v1). Trocar de lugar
 * remonta o componente (`key` na página); navegar para outra tela do mesmo lugar só rola.
 */
export function Sequence({ data, screen, moveFocus, navigationId }: SequenceProps) {
  const { meta, place, showcase } = data;
  const order = screenOrder(meta.season !== null, showcase.products.length > 0, place.kind === 'state');
  const target = screen && order.includes(screen) ? screen : null;
  const first = order[0] ?? 'horas';
  const containerRef = useRef<HTMLDivElement>(null);
  const current = useCurrentScreen(containerRef, place.code, target ?? first);
  const announce = useAnnounce();
  const handled = useRef<number | null>(null);
  const label = placeLabel(place);
  useDocumentTitle(`${label} · Luzômetro`);

  useEffect(() => {
    // Uma vez por navegação (o modo estrito do React roda o efeito duas vezes na montagem).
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
    announce(`${label}: ${order.length} telas. Role para avançar.`);
  }, [navigationId, target, moveFocus, first, announce, label, order.length]);

  return (
    <>
      <TopBar placeName={label} progress={(order.indexOf(current) + 1) / order.length} />
      <ProgressNav
        code={place.code}
        placeName={label}
        order={order}
        names={screenNames(place.kind === 'state')}
        current={current}
        onSelect={(id) => { goToScreen(id); }}
      />
      <Main>
        <div ref={containerRef}>
          {order.map((id) => (
            <SequenceScreen key={id} id={id} data={data} />
          ))}
        </div>
      </Main>
    </>
  );
}
