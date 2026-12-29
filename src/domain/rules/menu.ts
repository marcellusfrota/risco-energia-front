import { PROJECT_HASH, RIGHTS_HASH } from './addresses.ts';
import { durationHash } from './duration/links.ts';
import { DURATION_BAR } from './duration/texts.ts';
import { outageHash } from './outage/links.ts';
import { OUTAGE_TITLE } from './outage/texts.ts';
import { PROJECT_TITLE } from './project/project.ts';

export type MenuId = 'outage' | 'duration' | 'rights' | 'companies' | 'cities' | 'project';

export interface MenuItem {
  readonly id: MenuId;
  readonly text: string;
  /** Nulo no item que ainda não tem página. */
  readonly href: string | null;
}

/** O item em destaque: quem está sem luz tem pressa. */
export const MENU_URGENT = { id: 'outage', text: OUTAGE_TITLE, href: outageHash() } as const;

/** O resto do menu do topo. As cidades e as distribuidoras ficam no rodapé, que é o mapa completo do site. */
export const MENU_ITEMS: readonly MenuItem[] = [
  { id: 'duration', text: DURATION_BAR, href: durationHash() },
  { id: 'rights', text: 'Seus direitos', href: RIGHTS_HASH },
  { id: 'companies', text: 'Para empresas', href: null },
  { id: 'cities', text: 'Para prefeituras', href: null },
  { id: 'project', text: PROJECT_TITLE, href: PROJECT_HASH },
];

/** Só no menu do celular, onde a marca pode aparecer sem o nome. */
export const MENU_HOME = { text: 'Página inicial', href: '#inicio' } as const;
