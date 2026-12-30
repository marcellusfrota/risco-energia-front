import type { OutageDuration } from '../../models/duration.ts';
import type { Meta } from '../../models/meta.ts';
import { periodLabel } from '../period.ts';
import { statePhrases } from '../states.ts';
import { CHANCE_LEAD, NOW_TITLE } from '../restoration/texts.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { stateSentence } from './phrases.ts';
import { DURATION_LEAD, DURATION_TITLE } from './texts.ts';

export interface StateDuration {
  readonly meta: Meta;
  readonly duration: OutageDuration;
}

/** Página estática do tempo de volta (`/tempo-sem-luz`): os números dos estados; os das cidades, na busca. */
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
      `${NOW_TITLE} ${CHANCE_LEAD}`,
    ],
    link: { href: '/sem-luz', text: 'Escolher a distribuidora e ver a chance de a luz voltar' },
  };
}
