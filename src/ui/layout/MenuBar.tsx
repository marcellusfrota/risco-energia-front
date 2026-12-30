import { MENU_ITEMS, MENU_URGENT, type MenuId } from '../../domain/rules/menu.ts';
import { Icon } from '../components/Icon.tsx';
import { useOutageHref } from '../outage/OutageEntry.tsx';
import { CURRENT_ITEM } from './currentItem.ts';

const LINK = `inline-flex min-h-11 items-center font-bold no-underline hover:underline ${CURRENT_ITEM}`;

/** O menu aberto na barra, na janela larga. */
export function MenuBar({ current }: { current: MenuId | undefined }) {
  const outageHref = useOutageHref();
  return (
    <nav aria-label="Principal">
      <ul className="flex items-center gap-5 text-note whitespace-nowrap">
        {MENU_ITEMS.map(({ id, text, href }) => (
          <li key={id}>
            <a href={href} aria-current={id === current || undefined} className={LINK}>
              {text}
            </a>
          </li>
        ))}
        <li>
          <a
            href={outageHref}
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
