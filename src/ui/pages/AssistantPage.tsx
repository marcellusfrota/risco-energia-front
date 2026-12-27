import {
  ASSISTANT_CONTACT, ASSISTANT_EXAMPLES, ASSISTANT_LEAD, ASSISTANT_OTHERS, ASSISTANT_PRIVACY, ASSISTANT_STEPS,
  ASSISTANT_TITLE, MCP_URL,
} from '../../domain/rules/assistant/texts.ts';
import { INDEPENDENCE } from '../../domain/rules/independence.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { GO_HOME } from '../layout/topBarActions.ts';
import { OutageSection } from '../outage/OutageSection.tsx';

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
      <div className="grid gap-3">
        <h2 id="titulo-conectar" className={HEADING}>Como conectar</h2>
        {/* `select-all`: um toque seleciona o endereço inteiro, para copiar. */}
        <p className="rounded-card bg-white-soft px-5 py-4">
          <code className="text-note font-bold break-all select-all">{MCP_URL}</code>
        </p>
        <ol aria-labelledby="titulo-conectar" className="grid max-w-[38rem] list-decimal gap-2 pl-6">
          {ASSISTANT_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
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
      <div className="grid gap-3">
        <h2 className={HEADING}>Privacidade</h2>
        <Paragraph>{ASSISTANT_PRIVACY}</Paragraph>
        <a href={ASSISTANT_CONTACT.url} target="_blank" rel="noopener" className="inline-block justify-self-start py-[0.55rem] font-bold">
          {ASSISTANT_CONTACT.label}
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
        <Note>{INDEPENDENCE}</Note>
      </div>
    </OutageSection>
  );
}
