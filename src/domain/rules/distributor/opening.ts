import { formatInteger } from '../../format/numbers.ts';
import { plural } from '../../format/text.ts';
import type { DistributorPage } from '../../models/distributorPage.ts';
import type { StateRef } from '../../models/states.ts';
import { statePhrases } from '../states.ts';

/** Aviso fixo da página: estimativa, não indicador oficial, sem vínculo com a distribuidora. */
export const DISTRIBUTOR_NOTICE =
  'São estimativas de um projeto independente, feitas com os dados abertos da ANEEL. Não são os indicadores ' +
  'oficiais de continuidade (DEC e FEC) e não têm relação com a distribuidora nem com a ANEEL.';

function sheetSentence(withSheet: number, without: number): string {
  if (withSheet + without === 1) return `A cidade ${without === 0 ? 'tem' : 'não tem'} ficha própria no Luzômetro.`;
  if (without === 0) return 'Todas têm ficha própria no Luzômetro.';
  if (withSheet === 0) return 'Nenhuma tem ficha própria no Luzômetro.';
  return (
    `${formatInteger(withSheet)} ${plural(withSheet, 'tem', 'têm')} ficha própria no Luzômetro; ` +
    `${formatInteger(without)} não ${plural(without, 'tem', 'têm')}.`
  );
}

/** As cidades que a distribuidora atende: quantas, quantas têm ficha e quantas são divididas. */
export function openingParagraphs(page: DistributorPage, state: StateRef): string[] {
  const { municipalitiesWithSheet: withSheet, municipalitiesWithoutSheet: without, dividedMunicipalities: divided } = page.header;
  const total = withSheet + without;
  const lines = [
    `A ${page.name} distribui energia em ${formatInteger(total)} ${plural(total, 'cidade', 'cidades')} ${statePhrases(state).of}.`,
    sheetSentence(withSheet, without),
  ];
  if (divided > 0) {
    lines.push(
      `${formatInteger(divided)} ${plural(divided, 'dessas cidades também é atendida', 'dessas cidades também são atendidas')} ` +
        'por outra distribuidora.',
    );
  }
  return lines;
}
