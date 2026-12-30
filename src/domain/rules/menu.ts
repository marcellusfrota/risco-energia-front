import { PROJECT_HASH } from './addresses.ts';
import { AUDIENCES, type Audience } from './audience/audiences.ts';
import { OUTAGE_TITLE } from './outage/texts.ts';
import { PROJECT_TITLE } from './project/project.ts';

export type MenuId = 'outage' | Audience['kind'] | 'project';

export interface MenuItem {
  readonly id: MenuId;
  readonly text: string;
  readonly href: string;
}

/** O item em destaque: quem está sem luz tem pressa. O endereço depende da página (`useOutageHref`). */
export const MENU_URGENT: Omit<MenuItem, 'href'> = { id: 'outage', text: OUTAGE_TITLE };

/** O resto do menu do topo. As consultas e os direitos ficam no rodapé, que é o mapa completo do site. */
export const MENU_ITEMS: readonly MenuItem[] = [
  ...AUDIENCES.map(({ kind, name, hash }) => ({ id: kind, text: name, href: hash })),
  { id: 'project', text: PROJECT_TITLE, href: PROJECT_HASH },
];

/** Só no menu do celular, onde a marca pode aparecer sem o nome. */
export const MENU_HOME = { text: 'Página inicial', href: '#inicio' } as const;
