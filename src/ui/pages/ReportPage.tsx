import { CITY_HALLS } from '../../domain/rules/audience/audiences.ts';
import { REPORT_LEAD, REPORT_NAME } from '../../domain/rules/report/texts.ts';
import { Paragraph } from '../components/text.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { ReportTool } from '../report/ReportTool.tsx';

interface Props {
  /** A cidade do endereço (`#relatorio=`); nula na escolha. */
  readonly code: string | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Relatório do município (`#relatorio-do-municipio`). Sem publicidade. Com uma cidade, quem recebe o foco é a folha. */
export function ReportPage({ code, moveFocus, navigationId }: Props) {
  return (
    <OutageSection
      title={REPORT_NAME}
      documentTitle={REPORT_NAME}
      eyebrow={CITY_HALLS.name}
      icon="prefeitura"
      current={CITY_HALLS.kind}
      moveFocus={moveFocus && code === null}
      navigationId={navigationId}
    >
      <Paragraph>{REPORT_LEAD}</Paragraph>
      <ReportTool code={code} moveFocus={moveFocus} navigationId={navigationId} />
    </OutageSection>
  );
}
