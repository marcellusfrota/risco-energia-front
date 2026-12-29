import { Icon } from '../components/Icon.tsx';
import type { BarPlace } from './barPlace.ts';

/** O nome do lugar, que leva à escolha de outro; o comprido termina em reticências. */
export function PlaceButton({ name, href, change }: BarPlace) {
  return (
    <a
      href={href}
      className="inline-flex min-h-11 min-w-0 items-center gap-2 rounded-full border-2 border-data bg-white px-4 text-rot font-bold no-underline hover:bg-data hover:text-white max-sm:px-3"
    >
      <span className="truncate">{name}</span>
      <span className="sr-only">: {change}</span>
      <Icon name="trocar" className="size-5" />
    </a>
  );
}
