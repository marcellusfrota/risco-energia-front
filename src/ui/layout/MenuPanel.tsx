import { MENU_HOME, MENU_ITEMS, MENU_URGENT, type MenuId } from '../../domain/rules/menu.ts';
import { COMING_SOON } from '../../domain/rules/tools.ts';
import { Icon } from '../components/Icon.tsx';

interface Props {
  readonly id: string;
  readonly current: MenuId | undefined;
  readonly onPick: () => void;
}

const ROW = 'flex min-h-12 items-center justify-between gap-3 border-t border-line text-rot';

/** Os itens do menu do celular, um por linha: o mais urgente primeiro, a página inicial por último. */
export function MenuPanel({ id, current, onPick }: Props) {
  return (
    <nav
      id={id}
      aria-label="Principal"
      className="absolute inset-x-0 top-full max-h-[calc(100svh-var(--bar-height))] overflow-y-auto overscroll-contain bg-paper px-page py-4 shadow-[0_1rem_2rem_rgb(30_27_24/0.25)]"
    >
      <ul>
        <li className="mb-4">
          <a
            href={MENU_URGENT.href}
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
            {href === null ? (
              <span className={`${ROW} text-ink-2`}>
                {text}{' '}
                <span className="flex-none rounded-full bg-ink-2 px-2 py-0.5 text-[0.8125rem] leading-tight font-bold text-white">{COMING_SOON}</span>
              </span>
            ) : (
              <a
                href={href}
                aria-current={item === current || undefined}
                onClick={onPick}
                className={`${ROW} font-bold no-underline aria-[current=true]:text-ink`}
              >
                {text}
              </a>
            )}
          </li>
        ))}
        <li>
          <a href={MENU_HOME.href} onClick={onPick} className={`${ROW} font-bold no-underline`}>
            {MENU_HOME.text}
          </a>
        </li>
      </ul>
    </nav>
  );
}
