import { MENU_ITEMS, MENU_URGENT, type MenuId } from '../../domain/rules/menu.ts';
import { Icon } from '../components/Icon.tsx';

const LINK =
  'inline-flex min-h-11 items-center font-bold no-underline hover:underline ' +
  'aria-[current=true]:text-ink aria-[current=true]:underline aria-[current=true]:decoration-sun aria-[current=true]:decoration-[0.2em]';

/** O menu aberto na barra, na janela larga. */
export function MenuBar({ current }: { current: MenuId | undefined }) {
  return (
    <nav aria-label="Principal">
      <ul className="flex items-center gap-4 text-note min-[90rem]:gap-5 whitespace-nowrap">
        {MENU_ITEMS.map(({ id, text, href }) => (
          <li key={id}>
            {href === null ? (
              <span title="Em breve" className="text-ink-2">
                {text}
                <span className="sr-only"> (em breve)</span>
              </span>
            ) : (
              <a href={href} aria-current={id === current || undefined} className={LINK}>
                {text}
              </a>
            )}
          </li>
        ))}
        <li>
          <a
            href={MENU_URGENT.href}
            aria-current={MENU_URGENT.id === current || undefined}
            className="inline-flex min-h-11 items-center gap-[0.4rem] rounded-full bg-data px-4 font-bold text-white no-underline hover:bg-data-dark hover:text-white"
          >
            <Icon name="raio" className="size-5" />
            {MENU_URGENT.text}
          </a>
        </li>
      </ul>
    </nav>
  );
}
