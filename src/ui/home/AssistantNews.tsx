import { ASSISTANT_HASH } from '../../domain/rules/addresses.ts';
import { ASSISTANT_NEWS } from '../../domain/rules/assistant/texts.ts';
import { Icon } from '../components/Icon.tsx';

/** Faixa de novidade que leva à página do conector, na largura da coluna. */
export function AssistantNews() {
  return (
    <a
      href={ASSISTANT_HASH}
      className="flex flex-wrap items-center gap-4 rounded-[0.9rem] border-2 border-sun bg-bg-season px-4 py-3 text-ink no-underline hover:border-data hover:text-ink sm:gap-5 sm:px-6 sm:py-4"
    >
      <Icon name="assistente" className="size-9 text-data sm:size-12" />
      <span className="grid flex-1 justify-items-start gap-1">
        <span className="rounded-full bg-sun px-3 text-note font-bold">{ASSISTANT_NEWS.tag}</span>{' '}
        <span className="text-rot leading-snug font-bold sm:text-txt sm:leading-snug">{ASSISTANT_NEWS.title}</span>{' '}
        <span className="text-note">{ASSISTANT_NEWS.detail}</span>
      </span>
      <span aria-hidden="true" className="text-txt font-bold text-data">
        →
      </span>
    </a>
  );
}
