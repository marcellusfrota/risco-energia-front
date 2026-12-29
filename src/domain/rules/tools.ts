import { SOLAR_HASH } from './addresses.ts';
import { durationHash } from './duration/links.ts';
import { DURATION_BUTTON } from './duration/texts.ts';
import { outageHash } from './outage/links.ts';
import { OUTAGE_TITLE } from './outage/texts.ts';
import { SOLAR_TITLE } from './solar/texts.ts';

export const TOOLS_TITLE = 'Conheça algumas de nossas ferramentas';
/** Do que as páginas dos públicos prometem e ainda não existe. */
export const COMING_SOON = 'Em breve';

export interface Tool {
  readonly id: 'outage' | 'duration' | 'solar';
  readonly title: string;
  readonly href: string;
}

/** As ferramentas da tela inicial, na ordem do quadro. */
export const TOOLS: readonly Tool[] = [
  { id: 'outage', title: OUTAGE_TITLE, href: outageHash() },
  { id: 'duration', title: DURATION_BUTTON, href: durationHash() },
  { id: 'solar', title: SOLAR_TITLE, href: SOLAR_HASH },
];
