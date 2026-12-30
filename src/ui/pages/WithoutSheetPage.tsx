import { useEffect, useRef } from 'react';
import type { Meta } from '../../domain/models/meta.ts';
import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { distributorLine } from '../../domain/rules/distributors.ts';
import { ESTIMATE_NOTICE } from '../../domain/rules/estimates.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { reasonText } from '../../domain/rules/withoutSheet.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';
import { Icon } from '../components/Icon.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { Main } from '../layout/Main.tsx';
import { TopBar } from '../layout/TopBar.tsx';
import { changeCity } from '../layout/barPlace.ts';
import { usePageDistributors } from '../outage/OutageEntry.tsx';
import { OutageLinks } from '../outage/OutageLinks.tsx';

interface Props {
  readonly meta: Meta;
  readonly city: CityWithoutSheet;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Cidade sem ficha própria: por quê, quem distribui a energia e o caminho para a ficha do estado. */
export function WithoutSheetPage({ meta, city, moveFocus, navigationId }: Props) {
  const phrases = statePhrases(meta.state);
  const name = `${city.name} (${meta.state.abbreviation})`;
  const line = distributorLine(meta.distributors.filter((d) => city.distributors.includes(d.code)));
  const titleRef = useRef<HTMLHeadingElement>(null);
  useDocumentTitle(`${name} · Luzômetro`);
  usePageDistributors(city.distributors);

  // Como nas outras páginas: o topo e, depois de navegar, o foco no título.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (moveFocus) titleRef.current?.focus();
  }, [navigationId, moveFocus]);

  return (
    <>
      <TopBar place={changeCity(city.name)} progress={1} />
      <Main>
        <section
          aria-labelledby="titulo-sem-ficha"
          className="grid min-h-svh items-center bg-bg-position px-page pt-[calc(var(--bar-height)+2rem)] pb-12"
        >
          <div className="mx-auto grid w-full max-w-[46rem] justify-items-start gap-5">
            <p className="flex items-center gap-[0.6rem] text-rot font-bold">
              <Icon name="pino" />
              <span>Cidade sem ficha própria</span>
            </p>
            <h1
              id="titulo-sem-ficha"
              ref={titleRef}
              tabIndex={-1}
              className="font-title text-tit font-semibold tracking-[-0.01em] text-balance"
            >
              {`${name} não tem ficha própria`}
            </h1>
            {line !== null && <Note>{line}</Note>}
            <Paragraph>{reasonText(city.reason, city.name, phrases.of, meta.forecast.dataUntil)}</Paragraph>
            <a href={placeHash(meta.state.code)} className={OUTLINE_BUTTON}>
              {`Ver a ficha ${phrases.of}`}
              <span aria-hidden="true">→</span>
            </a>
            <OutageLinks codes={city.distributors} />
            <Note>{ESTIMATE_NOTICE}</Note>
          </div>
        </section>
      </Main>
    </>
  );
}
