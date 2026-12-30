import { CITY_HALLS } from '../../domain/rules/audience/audiences.ts';
import { searchLabel } from '../../domain/rules/citySearch.ts';
import { REPORT_LEAD, REPORT_NAME, reportOf } from '../../domain/rules/report/texts.ts';
import { Paragraph } from '../components/text.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { ReportTool } from '../report/ReportTool.tsx';
import { useSearchCities } from './useSearchCities.ts';

interface Props {
  /** A cidade do endereço (`#relatorio=`); nula na escolha. */
  readonly code: string | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Relatório do município (`#relatorio-do-municipio`). Sem publicidade. Com uma cidade, quem recebe o foco é a folha. */
export function ReportPage({ code, moveFocus, navigationId }: Props) {
  const search = useSearchCities();
  const city = search.status === 'ready' ? search.data.cities.find((c) => c.code === code) : undefined;
  return (
    <OutageSection
      title={REPORT_NAME}
      // O navegador dá este nome ao PDF.
      documentTitle={city ? reportOf(searchLabel(city)) : REPORT_NAME}
      eyebrow={CITY_HALLS.name}
      icon="prefeitura"
      current={CITY_HALLS.kind}
      moveFocus={moveFocus && code === null}
      navigationId={navigationId}
    >
      <Paragraph>{REPORT_LEAD}</Paragraph>
      <ReportTool search={search} code={code} moveFocus={moveFocus} navigationId={navigationId} />
    </OutageSection>
  );
}
