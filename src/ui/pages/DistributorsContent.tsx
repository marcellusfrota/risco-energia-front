import { useEffect, useRef } from 'react';
import { formatDate } from '../../domain/format/dates.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { distributorHash, distributorsHash } from '../../domain/rules/distributor/addresses.ts';
import { distributorsTitle, servedLine, sizeLine } from '../../domain/rules/distributor/list.ts';
import { DISTRIBUTOR_NOTICE } from '../../domain/rules/distributor/opening.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { Icon } from '../components/Icon.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { Main } from '../layout/Main.tsx';
import { TopBar } from '../layout/TopBar.tsx';
import { usePageDistributors } from '../outage/OutageEntry.tsx';
import type { DistributorsListing } from './useDistributorsListing.ts';

interface Props {
  readonly data: DistributorsListing;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** As distribuidoras de um estado: o nome, as cidades e o tamanho de cada uma, sem desempenho. */
export function DistributorsContent({ data, moveFocus, navigationId }: Props) {
  const { state, otherStates, list } = data;
  const title = distributorsTitle(state, list.items.length);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useDocumentTitle(`${title} · Luzômetro`);
  usePageDistributors(list.items.map((item) => item.code));

  // Como nas outras páginas: o topo e, depois de navegar, o foco no título.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (moveFocus) titleRef.current?.focus();
  }, [navigationId, moveFocus]);

  return (
    <>
      <TopBar />
      <Main>
        <section
          aria-labelledby="titulo-distribuidoras"
          className="grid min-h-svh items-center bg-bg-circuits px-page pt-[calc(var(--bar-height)+2rem)] pb-12"
        >
          <div className="mx-auto grid w-full max-w-[46rem] justify-items-start gap-5">
            <p className="flex items-center gap-[0.6rem] text-rot font-bold">
              <Icon name="poste" />
              <span>Distribuidoras</span>
            </p>
            <h1 id="titulo-distribuidoras" ref={titleRef} tabIndex={-1} className="font-title text-tit font-semibold tracking-[-0.01em] text-balance">
              {title}
            </h1>
            <Paragraph>
              Em ordem alfabética. Cada página mostra como o serviço mudou desde 2018, como são as interrupções, as cidades
              atendidas e a qualidade dos dados abertos.
            </Paragraph>
            <ul className="grid w-full gap-1">
              {list.items.map((item) => (
                <li key={item.code} className="grid gap-[0.15rem] border-b border-line py-3">
                  <a href={distributorHash(item.code)} className="justify-self-start font-title text-[1.35rem] font-bold">
                    {item.name}
                  </a>
                  <span className="text-note">{servedLine(item)}</span>
                  <span className="text-note text-ink-2">{sizeLine(item)}</span>
                </li>
              ))}
            </ul>
            <Note>{`Dados até ${formatDate(list.dataUntil)}.`}</Note>
            <Note>{DISTRIBUTOR_NOTICE}</Note>
            <a href={placeHash(state.code)} className="inline-block py-[0.55rem] font-bold">
              {`Ver a página ${statePhrases(state).of}`}
            </a>
            {otherStates.map((other) => (
              <a key={other.code} href={distributorsHash(other.code)} className="inline-block py-[0.55rem] font-bold">
                {`Distribuidoras ${statePhrases(other).of}`}
              </a>
            ))}
          </div>
        </section>
      </Main>
    </>
  );
}
