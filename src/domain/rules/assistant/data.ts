import { capitalize } from '../../format/text.ts';
import type { AssistantCity, AssistantData, AssistantGuide, AssistantState } from '../../models/assistantData.ts';
import type { Meta } from '../../models/meta.ts';
import type { StateCities } from '../../models/municipality.ts';
import type { OutageGuide } from '../../models/outageGuide.ts';
import { placePath, RIGHTS_HASH, statePath } from '../addresses.ts';
import { chanceSentence, cityWideChance } from '../chance.ts';
import { INDEPENDENCE } from '../independence.ts';
import { OUTAGE_GUIDES } from '../outage/guides/index.ts';
import { outagePath } from '../outage/links.ts';
import { appLine, CHANNEL_LABELS, complaintSteps, HAVE_BILL, NOT_RECORDED, SAFETY } from '../outage/texts.ts';
import { RIGHTS_DISCLAIMER, RIGHTS_OTHER, RIGHTS_OTHER_SOURCE } from '../rights/texts.ts';
import { RIGHT_TOPICS } from '../rights/topics.ts';
import { soleCity, soleCityNote } from '../soleCity.ts';
import { statePhrases } from '../states.ts';
import { reasonText } from '../withoutSheet.ts';

interface StateData {
  readonly meta: Meta;
  readonly cities: StateCities;
}

interface Input {
  readonly states: readonly StateData[];
  /** Endereço do site, sem barra no fim. */
  readonly site: string;
  readonly generatedOn: string;
}

/** A frase da tela de chance ("de chance de faltar luz…"), como frase inteira. */
function chanceNote(): string {
  const sentence = chanceSentence('da cidade').map((segment) => segment.text).join('');
  return capitalize(sentence.replace(/^de /, ''));
}

function stateData({ meta: { state }, cities }: StateData): AssistantState {
  const sole = soleCity(cities);
  return {
    code: state.code,
    abbreviation: state.abbreviation,
    name: state.name,
    path: sole === null ? statePath(state.name) : placePath(sole.name),
    note: sole === null ? null : soleCityNote(state.code),
  };
}

function citiesOf({ meta, cities }: StateData): AssistantCity[] {
  const base = (city: { readonly code: string; readonly name: string; readonly distributors: readonly string[] }) => ({
    code: city.code, name: city.name, state: meta.state.code, path: placePath(city.name), distributors: city.distributors,
  });
  const { of } = statePhrases(meta.state);
  return [
    ...cities.withSheet.map((city) => ({ ...base(city), withoutSheet: null })),
    ...cities.withoutSheet.map((city) => ({
      ...base(city), withoutSheet: reasonText(city.reason, city.name, of, meta.forecast.dataUntil),
    })),
  ];
}

function guideData(guide: OutageGuide): AssistantGuide {
  return {
    code: guide.code,
    name: guide.name,
    state: guide.state,
    path: outagePath(guide.code),
    channels: guide.channels.map(({ kind, value, href, note }) => ({ label: CHANNEL_LABELS[kind], value, href, note: note ?? null })),
    app: appLine(guide),
    // O espaço que não quebra só serve à tela.
    steps: complaintSteps(guide).map((step) => step.replaceAll('\u00a0', ' ')),
    sources: guide.sources,
    checkedOn: guide.checkedOn,
  };
}

/** Monta `dados/assistentes.json`: os mesmos textos das páginas, para o servidor MCP (D-070). */
export function buildAssistantData({ states, site, generatedOn }: Input): AssistantData {
  return {
    schema: 1,
    generatedOn,
    site,
    notice: INDEPENDENCE,
    chanceNote: chanceNote(),
    cityWideNote: cityWideChance(2) ?? '',
    states: states.map(stateData),
    cities: states.flatMap(citiesOf),
    outage: {
      path: outagePath(),
      safety: `${SAFETY.title} ${SAFETY.text}`,
      haveBill: HAVE_BILL,
      // A resposta do assistente é lida fora do site: aqui, quem faz continua junto.
      notice: `O Luzômetro é um projeto independente, sem relação com as distribuidoras. ${NOT_RECORDED}`,
      guides: OUTAGE_GUIDES.map(guideData),
    },
    rights: {
      path: `/${RIGHTS_HASH.slice(1)}`,
      disclaimer: RIGHTS_DISCLAIMER,
      other: RIGHTS_OTHER,
      otherSource: RIGHTS_OTHER_SOURCE,
      topics: RIGHT_TOPICS,
    },
  };
}
