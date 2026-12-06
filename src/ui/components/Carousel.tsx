import { type ReactNode, useRef } from 'react';
import { useCarousel } from '../hooks/useCarousel.ts';

interface Props {
  readonly id: string;
  readonly label: string;
  /** Os itens (`<li>`). */
  readonly children: ReactNode;
}

const ARROW =
  'size-12 cursor-pointer rounded-full border-2 border-data bg-white font-bold text-data hover:bg-data hover:text-white aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-white aria-disabled:hover:text-data';

/**
 * Lista rolável na horizontal, com setas. Nas pontas a seta fica `aria-disabled` (e não
 * `disabled`) para não perder o foco do teclado.
 */
export function Carousel({ id, label, children }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const carousel = useCarousel(listRef);
  const arrow = (direction: -1 | 1, name: string, symbol: string, disabled: boolean) => (
    <button
      type="button"
      aria-controls={id}
      aria-label={name}
      aria-disabled={disabled}
      onClick={() => { if (!disabled) carousel.scroll(direction); }}
      className={ARROW}
    >
      <span aria-hidden="true">{symbol}</span>
    </button>
  );
  return (
    <div className="grid min-w-0 gap-4">
      <ul
        ref={listRef}
        id={id}
        aria-label={label}
        className="grid snap-x snap-mandatory auto-cols-[minmax(15rem,18rem)] grid-flow-col gap-5 overflow-x-auto overscroll-x-contain scroll-px-1 px-1 pt-1 pb-3"
      >
        {children}
      </ul>
      <div hidden={carousel.fits} className="flex justify-end gap-3">
        {arrow(-1, 'Produtos anteriores', '←', carousel.atStart)}
        {arrow(1, 'Próximos produtos', '→', carousel.atEnd)}
      </div>
    </div>
  );
}
