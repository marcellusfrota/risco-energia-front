import type { ReactNode } from 'react';
import { SOLAR_HASH } from '../../domain/rules/addresses.ts';
import { SUN_TAX_SECTIONS, type SunTaxSectionId } from '../../domain/rules/sunTax/sections.ts';
import { SUN_TAX_DISCLAIMER, SUN_TAX_SUMMARY, SUN_TAX_TITLE, TO_CALCULATOR } from '../../domain/rules/sunTax/texts.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { ArticleSection } from '../sunTax/ArticleSection.tsx';
import { DistributorCosts } from '../sunTax/DistributorCosts.tsx';
import { YearShareTable } from '../sunTax/YearShareTable.tsx';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

const TABLES: Readonly<Partial<Record<SunTaxSectionId, ReactNode>>> = {
  percentuais: <YearShareTable />,
  distribuidoras: <DistributorCosts />,
};

/** Artigo sobre a "taxação do sol" (`#taxacao-do-sol`): o texto não depende da API, só a tabela por distribuidora. Sem publicidade. */
export function SunTaxPage(focus: Props) {
  return (
    <OutageSection title={SUN_TAX_TITLE} documentTitle={SUN_TAX_TITLE} eyebrow="Energia solar" icon="solar" {...focus}>
      {/* No celular o recuo não cresce com a letra: em 200%, o cartão alargaria a página. */}
      <div className="grid min-w-0 gap-8 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere sm:p-8">
        <Paragraph>{SUN_TAX_SUMMARY}</Paragraph>
        {SUN_TAX_SECTIONS.map((section) => (
          <ArticleSection key={section.id} section={section}>{TABLES[section.id]}</ArticleSection>
        ))}
        <a href={SOLAR_HASH} className={`${OUTLINE_BUTTON} justify-self-start`}>{TO_CALCULATOR}</a>
        <Note>{SUN_TAX_DISCLAIMER}</Note>
      </div>
    </OutageSection>
  );
}
