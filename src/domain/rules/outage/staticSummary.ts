import { formatDate } from '../../format/dates.ts';
import type { OutageGuide } from '../../models/outageGuide.ts';
import { CHANCE_LEAD } from '../restoration/texts.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { guidesByState } from './byState.ts';
import { outagePath } from './links.ts';
import {
  appLine, BILL_HINT, CHANNEL_LABELS, complaintSteps, guideNotice, guidePageTitle, guideTitle, HAVE_BILL,
  OUTAGE_LEAD, OUTAGE_NOTICE, OUTAGE_PAGE_TITLE, OUTAGE_TITLE, SAFETY,
} from './texts.ts';

const SAFETY_LINE = `${SAFETY.title} ${SAFETY.text}`;

/** Página estática da escolha da distribuidora (`/sem-luz`), para quem a lê antes ou sem o JavaScript. */
export function outageChoiceSummary(): StaticSummary {
  return {
    title: `${OUTAGE_PAGE_TITLE} · Luzômetro`,
    description:
      'Faltou luz no Ceará, no Distrito Federal, no Espírito Santo ou em São Paulo? Veja o WhatsApp, o telefone e ' +
      'os outros canais da sua distribuidora.',
    heading: OUTAGE_TITLE,
    intro: [OUTAGE_LEAD, BILL_HINT],
    paragraphs: [SAFETY_LINE, OUTAGE_NOTICE],
    links: guidesByState().flatMap((state) =>
      state.guides.map((guide) => ({ href: outagePath(guide.code), text: `${guide.name} (${state.name})` })),
    ),
    link: { href: '/', text: 'Ver como é a energia na sua cidade' },
  };
}

/** Página estática do guia de uma distribuidora: os telefones e os links já vêm no HTML. */
export function outageGuideSummary(guide: OutageGuide): StaticSummary {
  const app = appLine(guide);
  return {
    title: `${guidePageTitle(guide.name)} · Luzômetro`,
    description:
      `Faltou luz na área da ${guide.name}? Veja o WhatsApp, o telefone e os outros canais oficiais ` +
      'para avisar, e o que fazer se não resolver.',
    heading: guideTitle(guide.name),
    links: guide.channels.map(({ kind, value, href, note }) => ({
      href, text: `${CHANNEL_LABELS[kind]}: ${value}`, ...(note === undefined ? {} : { note }),
    })),
    intro: [SAFETY_LINE],
    paragraphs: [
      CHANCE_LEAD,
      HAVE_BILL,
      ...(app === null ? [] : [app]),
      ...complaintSteps(guide),
      `Contatos conferidos em ${formatDate(guide.checkedOn)}.`,
      guideNotice(guide.name),
    ],
    link: { href: outagePath(), text: 'Escolher outra distribuidora' },
  };
}
