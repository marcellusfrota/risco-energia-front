import type { MenuId } from '../../domain/rules/menu.ts';
import { Icon } from '../components/Icon.tsx';
import { useMediaQuery } from '../hooks/viewport.ts';
import type { BarPlace } from './barPlace.ts';
import { MenuBar } from './MenuBar.tsx';
import { MenuDrawer } from './MenuDrawer.tsx';
import { PlaceButton } from './PlaceButton.tsx';

/** Daqui para cima cabem na barra a marca, o nome do lugar e o menu inteiro. */
const WIDE_MENU = '(width >= 80rem)';

/** Onde o nome do lugar precisa do espaço, a marca fica só com a lâmpada: no celular e com o menu largo até 90rem. */
const BRAND_WITH_PLACE = 'max-sm:sr-only min-[80rem]:max-[90rem]:sr-only';

interface Props {
  /** O lugar da página (cidade, estado ou distribuidora); nas outras, a barra não repete o título. */
  readonly place?: BarPlace;
  /** Parte da sequência já vista, de 0 a 1 (linha fina do celular); sem ela, a linha não aparece. */
  readonly progress?: number;
  /** O item do menu que é esta página. */
  readonly current?: MenuId;
}

/** Barra fixa de todas as páginas: marca, lugar, menu e, nas sequências, o progresso. */
export function TopBar({ place, progress, current }: Props) {
  const wide = useMediaQuery(WIDE_MENU);
  return (
    <header className="fixed inset-x-0 top-0 z-10 flex h-(--bar-height) items-center gap-2 border-b border-line bg-paper-glass px-page backdrop-blur-[6px] sm:gap-5">
      {/* "#inicio" e não "#" (v1): mesmo destino, a tela inicial, com um endereço válido. */}
      <a
        href="#inicio"
        className="inline-flex min-h-11 flex-none items-center gap-[0.35rem] font-title text-[min(1.3rem,7vw)] font-bold tracking-[-0.01em] text-ink no-underline hover:text-ink"
      >
        <Icon name="lampada" className="size-[1.15em]" />
        <span className={place && BRAND_WITH_PLACE}>Luzômetro</span>
      </a>
      {place && <PlaceButton {...place} />}
      <div className="ml-auto flex-none">{wide ? <MenuBar current={current} /> : <MenuDrawer current={current} />}</div>
      {progress !== undefined && (
        <div aria-hidden="true" className="absolute inset-x-0 -bottom-px h-[3px] wide:hidden">
          <span
            className="block h-full bg-data transition-[inline-size] duration-300 ease-out motion-reduce:transition-none"
            style={{ inlineSize: `${progress * 100}%` }}
          />
        </div>
      )}
    </header>
  );
}
