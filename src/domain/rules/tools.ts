import { durationHash } from './duration/links.ts';
import { DURATION_BUTTON } from './duration/texts.ts';
import { outageHash } from './outage/links.ts';
import { OUTAGE_TITLE } from './outage/texts.ts';

export const TOOLS_TITLE = 'Conheça algumas de nossas ferramentas';
export const COMING_SOON = 'Em breve';

export interface Tool {
  readonly id: 'outage' | 'duration' | 'solar';
  readonly title: string;
  /** Nulo na ferramenta que ainda não existe. */
  readonly href: string | null;
}

/** As ferramentas da tela inicial, na ordem do quadro. */
export const TOOLS: readonly Tool[] = [
  { id: 'outage', title: OUTAGE_TITLE, href: outageHash() },
  { id: 'duration', title: DURATION_BUTTON, href: durationHash() },
  { id: 'solar', title: 'Calculadora de painel solar', href: null },
];
