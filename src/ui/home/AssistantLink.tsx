import { ASSISTANT_HASH } from '../../domain/rules/addresses.ts';
import { ASSISTANT_TITLE } from '../../domain/rules/assistant/texts.ts';

/** Entrada para a página do conector; em texto, para não disputar com quem está sem luz. */
export function AssistantLink() {
  return (
    <a href={ASSISTANT_HASH} className="inline-flex min-h-[3.25rem] items-center px-2 font-bold">
      {ASSISTANT_TITLE}
    </a>
  );
}
