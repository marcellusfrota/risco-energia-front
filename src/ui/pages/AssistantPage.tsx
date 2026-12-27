import { PRIVACY_HASH } from '../../domain/rules/addresses.ts';
import {
  ASSISTANT_CONTACT, ASSISTANT_EXAMPLES, ASSISTANT_LEAD, ASSISTANT_OTHERS, ASSISTANT_PRIVACY, ASSISTANT_TITLE,
  CONNECT_BY_ADDRESS, CONNECT_BY_SEARCH, CONNECTORS_LINK, MCP_COPY, MCP_URL, POLICY_LINK,
} from '../../domain/rules/assistant/texts.ts';
import { INDEPENDENCE } from '../../domain/rules/independence.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';
import { CopyField } from '../components/CopyField.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { GO_HOME } from '../layout/topBarActions.ts';
import { OutageSection } from '../outage/OutageSection.tsx';
import { ConnectSteps } from './ConnectSteps.tsx';
import { WidgetSection } from './WidgetSection.tsx';

const HEADING = 'font-title text-[1.5rem] leading-[1.2] font-semibold';

interface Props {
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Como ligar o Luzômetro ao Claude (`#mcp`). Não usa a API. */
export function AssistantPage({ moveFocus, navigationId }: Props) {
  return (
    <OutageSection
      title={ASSISTANT_TITLE}
      documentTitle={ASSISTANT_TITLE}
      barTitle="Luzômetro no Claude"
      eyebrow="Assistentes"
      action={GO_HOME}
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <Paragraph>{ASSISTANT_LEAD}</Paragraph>
      <div className="grid gap-5">
        <h2 className={HEADING}>Como conectar</h2>
        <ConnectSteps id="titulo-pela-busca" way={CONNECT_BY_SEARCH}>
          <a href={CONNECTORS_LINK.url} target="_blank" rel="noopener" className={`${OUTLINE_BUTTON} justify-self-start`}>
            {CONNECTORS_LINK.label}
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </ConnectSteps>
        <ConnectSteps id="titulo-pelo-endereco" way={CONNECT_BY_ADDRESS}>
          <CopyField value={MCP_URL} texts={MCP_COPY} />
        </ConnectSteps>
        <Note>{ASSISTANT_OTHERS}</Note>
      </div>
      <div className="grid gap-3">
        <h2 id="titulo-perguntas" className={HEADING}>Perguntas para começar</h2>
        <ul aria-labelledby="titulo-perguntas" className="grid max-w-[38rem] list-disc gap-2 pl-6">
          {ASSISTANT_EXAMPLES.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </div>
      <WidgetSection headingClass={HEADING} />
      <div className="grid gap-3">
        <h2 className={HEADING}>Privacidade</h2>
        <Paragraph>{ASSISTANT_PRIVACY}</Paragraph>
        <a href={PRIVACY_HASH} className="inline-block justify-self-start py-[0.55rem] font-bold">
          {POLICY_LINK}
        </a>
        <a href={ASSISTANT_CONTACT.url} target="_blank" rel="noopener" className="inline-block justify-self-start py-[0.55rem] font-bold">
          {ASSISTANT_CONTACT.label}
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
        <Note>{INDEPENDENCE}</Note>
      </div>
    </OutageSection>
  );
}
