import { formatMoney } from '../../format/numbers.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { SUN_TAX_SECTIONS, type SunTaxSection } from './sections.ts';
import { type PricedDistributor, sunTaxTable, yearShares } from './table.ts';
import { noRuleYet, SUN_TAX_DISCLAIMER, SUN_TAX_SUMMARY, SUN_TAX_TITLE } from './texts.ts';

const shares = () => `${yearShares().map(({ year, share }) => `${year}: ${share}`).join('; ')}.`;

function values(distributors: readonly PricedDistributor[], today: string): readonly string[] {
  const table = sunTaxTable(distributors, today);
  if (table === null) return [noRuleYet(Number(today.slice(0, 4)))];
  const [first, second] = table.years;
  return [
    ...table.rows.map(({ name, without, costs }) =>
      `${name}: ${formatMoney(without, 2)} sem painel, ${formatMoney(costs[0], 2)} em ${first} e ${formatMoney(costs[1], 2)} em ${second}.`),
    ...table.notes,
  ];
}

function sectionText({ id, title, text, list = [], sources }: SunTaxSection): string {
  const parts = [`${title}${title.endsWith('?') ? '' : ':'}`, ...text, ...list];
  if (id === 'percentuais') parts.push(shares());
  if (sources.length > 0) parts.push(`Fontes: ${sources.map(({ label }) => label).join('; ')}.`);
  return parts.join(' ');
}

/** Página estática do artigo (`/taxacao-do-sol`), com os valores do dia da publicação. */
export function sunTaxSummary(distributors: readonly PricedDistributor[], today: string): StaticSummary {
  return {
    title: `${SUN_TAX_TITLE} · Luzômetro`,
    description:
      'Não é imposto sobre o sol: é a cobrança pelo uso da rede. Veja os percentuais por ano, o encargo novo de 2027 e ' +
      'quanto pesa na sua distribuidora.',
    heading: SUN_TAX_TITLE,
    paragraphs: [
      SUN_TAX_SUMMARY,
      ...SUN_TAX_SECTIONS.flatMap((section) =>
        section.id === 'distribuidoras' ? [sectionText(section), ...values(distributors, today)] : [sectionText(section)]),
      SUN_TAX_DISCLAIMER,
    ],
    link: { href: '/calculadora-solar', text: 'Fazer a conta na calculadora de energia solar' },
  };
}
