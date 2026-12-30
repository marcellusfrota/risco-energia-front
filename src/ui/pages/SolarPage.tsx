import { useAppliances } from '../../application/queries/queries.ts';
import { SOLAR_LEAD, SOLAR_PAGE_TITLE, SOLAR_TITLE, SOLAR_UNAVAILABLE } from '../../domain/rules/solar/texts.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import { OutageSection } from '../outage/OutageSection.tsx';
import { SolarCalculator } from '../solar/SolarCalculator.tsx';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

function Calculator() {
  const appliances = useAppliances();
  const online = useOnline();
  if (appliances.data !== undefined) return <SolarCalculator appliances={appliances.data} />;
  if (!appliances.isError) return <div aria-busy="true" className="min-h-svh"><Note>Carregando a lista de aparelhos…</Note></div>;
  if (!online) return <Note>{SOLAR_UNAVAILABLE.offline}</Note>;
  return (
    <div className="grid justify-items-start gap-3">
      <Note>{SOLAR_UNAVAILABLE.off}</Note>
      <RetryButton onRetry={() => { void appliances.refetch(); }} />
    </div>
  );
}

/** Calculadora de energia solar e baterias (`#calculadora-solar`). Sem publicidade, marca nem loja. */
export function SolarPage(focus: Props) {
  return (
    <OutageSection title={SOLAR_TITLE} documentTitle={SOLAR_PAGE_TITLE} eyebrow="Energia solar" icon="solar" {...focus}>
      <Paragraph>{SOLAR_LEAD}</Paragraph>
      <Calculator />
    </OutageSection>
  );
}
