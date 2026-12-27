import { formatDate } from '../../format/dates.ts';
import type { RightTopic } from '../../models/right.ts';
import { INDEPENDENCE } from '../independence.ts';
import { outagePath } from '../outage/links.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { RIGHTS_DISCLAIMER, RIGHTS_LEAD, RIGHTS_OTHER, RIGHTS_TITLE } from './texts.ts';
import { RIGHT_TOPICS } from './topics.ts';

const sourceList = (topic: RightTopic) => topic.sources.map((source) => source.label).join('; ');

/** Página estática de direitos (`/direitos`): o texto de cada assunto já vem no HTML. */
export function rightsSummary(): StaticSummary {
  return {
    title: `${RIGHTS_TITLE} · Luzômetro`,
    description:
      'Desconto na conta por falta de luz, aparelho queimado, corte, religação e aviso de desligamento: o que dizem as regras da ANEEL, com fonte e data.',
    heading: RIGHTS_TITLE,
    paragraphs: [
      RIGHTS_LEAD,
      RIGHTS_DISCLAIMER,
      ...RIGHT_TOPICS.map(
        (topic) => `${topic.title}: ${topic.text.join(' ')} Fontes: ${sourceList(topic)}. Conferido em ${formatDate(topic.checkedOn)}.`,
      ),
      RIGHTS_OTHER,
      INDEPENDENCE,
    ],
    link: { href: outagePath(), text: 'Está sem luz? Veja como avisar a distribuidora' },
  };
}
