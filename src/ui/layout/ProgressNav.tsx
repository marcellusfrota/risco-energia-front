import type { AnyScreenId } from '../../domain/rules/distributor/screens.ts';

interface Props<T extends AnyScreenId> {
  /** Endereço de cada tela (`#m=ce&tela=horas`, `#d=enel-ce&tela=anos`). */
  readonly hrefOf: (id: T) => string;
  readonly placeName: string;
  readonly order: readonly T[];
  readonly names: Readonly<Record<T, string>>;
  readonly current: T;
  readonly onSelect: (id: T) => void;
}

// O miolo claro mantém a bolinha visível sobre o rodapé, que é escuro.
const DOT =
  'size-3 rounded-full border-2 border-ink-2 bg-paper transition duration-200 motion-reduce:transition-none ' +
  'group-aria-[current=step]/link:scale-130 group-aria-[current=step]/link:border-data group-aria-[current=step]/link:bg-data ' +
  'forced-colors:forced-color-adjust-none forced-colors:group-aria-[current=step]/link:bg-[CanvasText]';

const NAME =
  'rounded-full bg-paper-soft px-[0.55rem] py-[0.15rem] opacity-0 transition-opacity duration-200 motion-reduce:transition-none ' +
  'group-hover/nav:opacity-100 group-focus-within/nav:opacity-100 group-aria-[current=step]/link:opacity-100';

/**
 * Progresso lateral (só no computador): um link por tela, com o endereço próprio. O clique
 * rola até a tela em vez de navegar, como na v1. O rodapé passa por cima dele, menos com o foco do teclado aqui.
 */
export function ProgressNav<T extends AnyScreenId>({ hrefOf, placeName, order, names, current, onSelect }: Props<T>) {
  return (
    <nav aria-label={`Telas de ${placeName}`} className="group/nav fixed top-1/2 right-5 z-9 has-focus-visible:z-10 hidden -translate-y-1/2 wide:block">
      <ol className="grid gap-[0.2rem]">
        {order.map((id) => (
          <li key={id}>
            <a
              href={hrefOf(id)}
              aria-current={id === current ? 'step' : undefined}
              onClick={(event) => {
                event.preventDefault();
                onSelect(id);
              }}
              className="group/link flex min-h-11 items-center justify-end gap-[0.6rem] text-[0.95rem] text-ink-2 no-underline aria-[current=step]:font-bold aria-[current=step]:text-ink"
            >
              <span className={NAME}>{names[id]}</span>
              <span aria-hidden="true" className={DOT} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
