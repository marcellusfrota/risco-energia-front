import { createContext, type ReactNode, use, useMemo, useState } from 'react';
import { useWideMenu } from './wideMenu.ts';

interface MenuState {
  readonly open: boolean;
  readonly setOpen: (open: boolean) => void;
}

const MenuStateContext = createContext<MenuState>({ open: false, setOpen: () => undefined });

interface Props {
  readonly navigationId: number;
  readonly children: ReactNode;
}

/**
 * Guarda o menu aberto acima das páginas: a barra é refeita quando os dados chegam, e o menu que a
 * pessoa abriu durante a espera não pode sumir. Outra navegação fecha, e a janela que alarga também:
 * ao estreitar de novo, o menu não reaparece sozinho.
 */
export function MenuStateProvider({ navigationId, children }: Props) {
  const [openAt, setOpenAt] = useState<number | null>(null);
  const wide = useWideMenu();
  if (wide && openAt !== null) setOpenAt(null);
  const state = useMemo<MenuState>(
    () => ({
      open: openAt === navigationId,
      setOpen: (open) => { setOpenAt(open ? navigationId : null); },
    }),
    [openAt, navigationId],
  );
  return <MenuStateContext value={state}>{children}</MenuStateContext>;
}

export function useMenuState(): MenuState {
  return use(MenuStateContext);
}
