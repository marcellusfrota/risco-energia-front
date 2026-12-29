import { formatDate } from '../../domain/format/dates.ts';
import type { ApplianceSource } from '../../domain/models/appliance.ts';
import { appliancesReadOn, METHOD, METHOD_TITLE, methodSources } from '../../domain/rules/solar/method.ts';
import { AccordionItem } from '../components/AccordionItem.tsx';
import { SourceLinks } from '../components/SourceLinks.tsx';
import { Note } from '../components/text.tsx';

/** A conta explicada, com as fontes. */
export function Method({ sources }: { sources: readonly ApplianceSource[] }) {
  const readOn = appliancesReadOn(sources);
  return (
    <section aria-label="Sobre a conta" className="rounded-card bg-white px-[min(1.25rem,5vw)] wrap-anywhere sm:px-8 [&>div]:border-b-0">
      <AccordionItem question={METHOD_TITLE}>
        {METHOD.map(({ term, text }) => <p key={term}><strong>{term}</strong>{`: ${text}`}</p>)}
        <SourceLinks sources={methodSources(sources)} />
        {readOn !== null && <Note>{`Consumo dos aparelhos lido em ${formatDate(readOn)}. Os que não têm etiqueta vêm da página do fabricante.`}</Note>}
      </AccordionItem>
    </section>
  );
}
