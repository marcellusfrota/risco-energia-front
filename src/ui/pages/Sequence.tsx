import { useRef } from 'react';
import { placeHash } from '../../domain/rules/addresses.ts';
import { isScreenId, screenNames, screenOrder, type ScreenId } from '../../domain/rules/screens.ts';
import { placeLabel } from '../../domain/rules/states.ts';
import { useCurrentScreen } from '../hooks/useCurrentScreen.ts';
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { useSequenceArrival } from '../hooks/useSequenceArrival.ts';
import { Main } from '../layout/Main.tsx';
import { ProgressNav } from '../layout/ProgressNav.tsx';
import { TopBar } from '../layout/TopBar.tsx';
import { changeCity, changeState } from '../layout/barPlace.ts';
import { usePageDistributors } from '../outage/OutageEntry.tsx';
import { isSoleCity, type SequenceData } from '../screens/sequenceData.ts';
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
  const order = screenOrder({
    hasSeason: meta.season !== null,
    hasProducts: showcase.products.length > 0,
    isState: place.kind === 'state',
    sole: isSoleCity(data),
  });
  const target = screen && order.includes(screen) ? screen : null;
  const first = order[0] ?? 'horas';
  const containerRef = useRef<HTMLDivElement>(null);
  const current = useCurrentScreen(containerRef, target ?? first, isScreenId, (id) => placeHash(place.code, id));
  const label = placeLabel(place);
  useDocumentTitle(`${label} · Luzômetro`);
  const isCity = place.kind === 'municipality';
  usePageDistributors((isCity ? place : meta).distributors.map((d) => d.code), isCity ? place.code : null);
  useSequenceArrival({
    navigationId, target, first, moveFocus, announcement: `${label}: ${order.length} telas. Role para avançar.`,
  });

  return (
    <>
      <TopBar
        place={place.kind === 'state' ? changeState(label) : changeCity(label)}
        progress={(order.indexOf(current) + 1) / order.length}
      />
      <ProgressNav
        hrefOf={(id) => placeHash(place.code, id)}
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
