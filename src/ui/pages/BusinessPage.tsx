import { COMPANIES } from '../../domain/rules/audience/audiences.ts';
import { BUSINESS_LEAD, BUSINESS_PRIVACY, BUSINESS_TITLE } from '../../domain/rules/business/texts.ts';
import { BusinessTool } from '../business/BusinessTool.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Prepare seu negócio (`#prepare-seu-negocio`). Sem publicidade, marca nem loja. */
export function BusinessPage(focus: Props) {
  return (
    <OutageSection
      title={BUSINESS_TITLE}
      documentTitle={BUSINESS_TITLE}
      eyebrow={COMPANIES.name}
      icon="loja"
      current={COMPANIES.kind}
      {...focus}
    >
      <Paragraph>{BUSINESS_LEAD}</Paragraph>
      <BusinessTool />
      <Note>{BUSINESS_PRIVACY}</Note>
    </OutageSection>
  );
}
