import { useRef } from 'react';
import { distributorHash, distributorsHash } from '../../domain/rules/distributor/addresses.ts';
import {
  DISTRIBUTOR_SCREEN_IDS,
  DISTRIBUTOR_SCREEN_NAMES,
  type DistributorScreenId,
  isDistributorScreenId,
} from '../../domain/rules/distributor/screens.ts';
import { useCurrentScreen } from '../hooks/useCurrentScreen.ts';
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { useSequenceArrival } from '../hooks/useSequenceArrival.ts';
import { Main } from '../layout/Main.tsx';
import { ProgressNav } from '../layout/ProgressNav.tsx';
import { TopBar } from '../layout/TopBar.tsx';
import { changeDistributor } from '../layout/barPlace.ts';
import { usePageDistributors } from '../outage/OutageEntry.tsx';
import type { DistributorData } from '../screens/distributor/distributorData.ts';
import { DistributorScreen } from '../screens/distributor/DistributorScreen.tsx';
import { goToScreen } from './goToScreen.ts';

export interface DistributorSequenceProps {
  readonly data: DistributorData;
  readonly screen: DistributorScreenId | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

const FIRST: DistributorScreenId = 'abertura';

/** As nove telas de uma distribuidora, com a barra e o progresso, como as de um lugar. */
export function DistributorSequence({ data, screen, moveFocus, navigationId }: DistributorSequenceProps) {
  const { page, state } = data;
  const order = DISTRIBUTOR_SCREEN_IDS;
  const containerRef = useRef<HTMLDivElement>(null);
  const hashOf = (id: DistributorScreenId) => distributorHash(page.code, id);
  const current = useCurrentScreen(containerRef, screen ?? FIRST, isDistributorScreenId, hashOf);
  useDocumentTitle(`${page.name} · Luzômetro`);
  usePageDistributors([page.code]);
  useSequenceArrival({
    navigationId, target: screen, first: FIRST, moveFocus, announcement: `${page.name}: ${order.length} telas. Role para avançar.`,
  });

  return (
    <>
      <TopBar
        place={changeDistributor(page.name, distributorsHash(state.code))}
        progress={(order.indexOf(current) + 1) / order.length}
      />
      <ProgressNav
        hrefOf={hashOf}
        placeName={page.name}
        order={order}
        names={DISTRIBUTOR_SCREEN_NAMES}
        current={current}
        onSelect={(id) => { goToScreen(id); }}
      />
      <Main>
        <div ref={containerRef}>
          {order.map((id) => (
            <DistributorScreen key={id} id={id} data={data} />
          ))}
        </div>
      </Main>
    </>
  );
}
