import { capitalize, formatList, plural } from '../../format/text.ts';
import type { DistributorList } from '../../models/distributorList.ts';
import type { DistributorPage } from '../../models/distributorPage.ts';
import type { StateIdentity } from '../../models/states.ts';
import { placePath, statePath } from '../addresses.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { statePhrases } from '../states.ts';
import { distributorsTitle } from './list.ts';
import { DISTRIBUTOR_NOTICE, openingParagraphs } from './opening.ts';
import { recentSentences } from './series.ts';

/** Primeiro ano da série; vale quando a distribuidora ainda não tem anos publicados. */
const SERIES_START = 2018;
const SOURCE = 'Estimativas com dados públicos da ANEEL.';

/** A única cidade do estado, quando ele só tem uma: a página dela responde pelo estado. */
type SoleCity = { readonly name: string } | null;

function stateLink(state: StateIdentity, sole: SoleCity): StaticSummary['link'] {
  if (sole !== null) return { href: placePath(sole.name), text: `Ver a página de ${sole.name} no Luzômetro` };
  return { href: statePath(state.name), text: `Ver as cidades ${statePhrases(state).of} no Luzômetro` };
}

/** Resumo da página estática de uma distribuidora, para quem lê a página sem JavaScript. */
export function distributorSummary(page: DistributorPage, state: StateIdentity, sole: SoleCity = null): StaticSummary {
  const where = statePhrases(state).in;
  const { municipalitiesWithSheet, municipalitiesWithoutSheet } = page.header;
  const cities = municipalitiesWithSheet + municipalitiesWithoutSheet;
  const served = cities === 1 ? 'a cidade atendida' : `as ${cities} cidades atendidas`;
  const since = page.series.years[0]?.year ?? SERIES_START;
  const heading = `${page.name}: interrupções de energia ${where}`;
  const [opening] = openingParagraphs(page, state);
  return {
    title: `${heading} · Luzômetro`,
    description:
      `${page.name} ${where}: como o serviço mudou desde ${since}, quanto duram as interrupções, ` +
      `${served} e a qualidade dos dados abertos. ${SOURCE}`,
    heading,
    paragraphs: [...(opening === undefined ? [] : [opening]), ...recentSentences(page.series.recent), DISTRIBUTOR_NOTICE],
    link: stateLink(state, sole),
  };
}

/** Resumo da página estática da listagem das distribuidoras de um estado. */
export function distributorsSummary(list: DistributorList, state: StateIdentity, sole: SoleCity = null): StaticSummary {
  const { of } = statePhrases(state);
  const count = list.items.length;
  const names = formatList(list.items.map((item) => item.name));
  const heading = distributorsTitle(state, count);
  return {
    title: `${capitalize(plural(count, 'distribuidora', 'distribuidoras'))} de energia ${of} · Luzômetro`,
    description: `${heading} no Luzômetro: ${names}. ${SOURCE}`,
    heading,
    paragraphs: [`${names}.`, DISTRIBUTOR_NOTICE],
    link: stateLink(state, sole),
  };
}
