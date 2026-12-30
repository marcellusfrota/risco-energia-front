import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';
import type { MenuId } from '../../domain/rules/menu.ts';
import { Icon } from '../components/Icon.tsx';
import type { IconName } from '../components/iconShapes.tsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { Main } from '../layout/Main.tsx';
import type { BarPlace } from '../layout/barPlace.ts';
import { TopBar } from '../layout/TopBar.tsx';

interface Props {
  readonly title: string;
  /** Título da aba do navegador, sem o nome do site. */
  readonly documentTitle: string;
  /** Linha curta acima do título. */
  readonly eyebrow?: string;
  readonly icon?: IconName;
  /** A cidade ou a distribuidora da página, que vira o botão de trocar. */
  readonly place?: BarPlace;
  /** O item do menu a que a página pertence. */
  readonly current?: MenuId;
  readonly moveFocus: boolean;
  readonly navigationId: number;
  readonly children: ReactNode;
}

/** Moldura das páginas de apoio e de texto, como a falta de luz, os direitos e o projeto: barra, título e o foco nele depois de navegar. Sem publicidade. */
export function OutageSection({
  title, documentTitle, eyebrow = 'Falta de luz', icon = 'raio', place, current, moveFocus, navigationId, children,
}: Props) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useDocumentTitle(`${documentTitle} · Luzômetro`);

  // Como nas outras páginas: o topo e, depois de navegar, o foco no título. O topo vem antes de qualquer foco: um
  // resultado que já nasce pronto dentro da página leva a tela até ele, e ela fica lá.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [navigationId, moveFocus]);
  useEffect(() => {
    if (moveFocus) titleRef.current?.focus();
  }, [navigationId, moveFocus]);

  return (
    <>
      <TopBar {...(place && { place })} {...(current && { current })} />
      <Main>
        <section
          aria-labelledby="titulo-sem-luz"
          className="grid min-h-svh items-start bg-bg-position px-page pt-[calc(var(--bar-height)+2rem)] pb-12"
        >
          {/* A coluna já é estreita: o texto dentro dela vai até a borda, sem outro limite. */}
          <div className="mx-auto grid w-full max-w-[46rem] gap-6 [&_:is(p,ul,ol)]:max-w-none">
            <p className="flex items-center gap-[0.6rem] text-rot font-bold">
              <Icon name={icon} />
              <span>{eyebrow}</span>
            </p>
            <h1
              id="titulo-sem-luz"
              ref={titleRef}
              tabIndex={-1}
              className="font-title text-tit font-semibold tracking-[-0.01em] text-pretty wrap-anywhere"
            >
              {title}
            </h1>
            {children}
          </div>
        </section>
      </Main>
    </>
  );
}
