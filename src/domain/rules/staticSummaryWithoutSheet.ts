import type { Meta } from '../models/meta.ts';
import type { CityWithoutSheet } from '../models/withoutSheet.ts';
import { statePath } from './addresses.ts';
import { distributorLine } from './distributors.ts';
import { ESTIMATE_NOTICE } from './estimates.ts';
import type { StaticSummary } from './staticSummary.ts';
import { statePhrases } from './states.ts';
import { REASON_LABELS, reasonText } from './withoutSheet.ts';

/** Resumo da página estática de uma cidade sem ficha própria: o motivo e o caminho para a ficha do estado. */
export function withoutSheetSummary(city: CityWithoutSheet, meta: Meta): StaticSummary {
  const phrases = statePhrases(meta.state);
  const name = `${city.name} (${meta.state.abbreviation})`;
  const line = distributorLine(meta.distributors.filter((d) => city.distributors.includes(d.code)));
  return {
    title: `Falta de energia em ${name} · Luzômetro`,
    description:
      `${name} não tem ficha própria no Luzômetro (${REASON_LABELS[city.reason]}). ` +
      `Veja a ficha ${phrases.of}, com dados públicos da ANEEL.`,
    heading: `${name} não tem ficha própria`,
    paragraphs: [
      ...(line === null ? [] : [line]),
      reasonText(city.reason, city.name, phrases.of, meta.forecast.dataUntil),
      ESTIMATE_NOTICE,
    ],
    link: { href: statePath(meta.state.name), text: `Ver a ficha ${phrases.of} no Luzômetro` },
  };
}
