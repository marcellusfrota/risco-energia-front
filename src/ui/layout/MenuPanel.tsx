import { MENU_HOME, MENU_ITEMS, MENU_URGENT, type MenuId } from '../../domain/rules/menu.ts';
import { Icon } from '../components/Icon.tsx';
import { useOutageHref } from '../outage/OutageEntry.tsx';
import { CURRENT_ITEM } from './currentItem.ts';

interface Props {
  readonly id: string;
  readonly current: MenuId | undefined;
  readonly onPick: () => void;
}

const ROW = `flex min-h-12 items-center border-t border-line text-rot font-bold no-underline ${CURRENT_ITEM}`;

/** Os itens do menu do celular, um por linha: o mais urgente primeiro, a página inicial por último. */
export function MenuPanel({ id, current, onPick }: Props) {
  const outageHref = useOutageHref();
  return (
    <nav
      id={id}
      aria-label="Principal"
      className="absolute inset-x-0 top-full max-h-[calc(100svh-var(--bar-height))] overflow-y-auto overscroll-contain bg-paper px-page py-4 shadow-[0_1rem_2rem_rgb(30_27_24/0.25)]"
    >
      <ul>
        <li className="mb-4">
          <a
            href={outageHref}
            aria-current={MENU_URGENT.id === current || undefined}
            onClick={onPick}
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-data px-4 text-rot font-bold text-white no-underline hover:bg-data-dark hover:text-white"
          >
            <Icon name="raio" className="size-5" />
            {MENU_URGENT.text}
          </a>
        </li>
        {MENU_ITEMS.map(({ id: item, text, href }) => (
          <li key={item}>
            <a href={href} aria-current={item === current || undefined} onClick={onPick} className={ROW}>
              {text}
            </a>
          </li>
        ))}
        <li>
          <a href={MENU_HOME.href} onClick={onPick} className={ROW}>
            {MENU_HOME.text}
          </a>
        </li>
      </ul>
    </nav>
  );
}
