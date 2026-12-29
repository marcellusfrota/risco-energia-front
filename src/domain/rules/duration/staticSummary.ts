import type { OutageDuration } from '../../models/duration.ts';
import type { Meta } from '../../models/meta.ts';
import { INDEPENDENCE } from '../independence.ts';
import { periodLabel } from '../period.ts';
import { statePhrases } from '../states.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { stateSentence } from './phrases.ts';
import { DURATION_LEAD, DURATION_TITLE, NOT_A_FORECAST } from './texts.ts';

export interface StateDuration {
  readonly meta: Meta;
  readonly duration: OutageDuration;
}

/** Página estática do tempo de volta (`/quanto-tempo-sem-luz`): os números dos estados; os das cidades, na busca. */
export function durationSummary(states: readonly StateDuration[]): StaticSummary {
  return {
    title: `${DURATION_TITLE} · Luzômetro`,
    description:
      'Veja, na sua cidade, em quanto tempo a luz voltou nas quedas mais recentes: até 1 hora, até 4 horas, até 8 ' +
      'horas ou mais. Com dados públicos da ANEEL.',
    heading: DURATION_TITLE,
    paragraphs: [
      DURATION_LEAD,
      ...states.map(({ meta, duration }) =>
        `${stateSentence(duration, statePhrases(meta.state).in)} De ${periodLabel(meta.sheet)}.`),
      'Cada vez que um consumidor ficou sem luz conta uma vez. Só entram interrupções não programadas, de 3 minutos ' +
        'ou mais, com dados públicos da ANEEL.',
      `${NOT_A_FORECAST.title} ${NOT_A_FORECAST.text}`,
      INDEPENDENCE,
    ],
    link: { href: '/sem-luz', text: 'Está sem luz? Veja como avisar a distribuidora' },
  };
}
