import { COMING_SOON } from '../../domain/rules/tools.ts';

/** Etiqueta do que ainda não existe. */
export function SoonTag({ className = '' }: { className?: string }) {
  return (
    <span className={`flex-none rounded-full bg-ink-2 px-2 py-0.5 text-[0.8125rem] leading-tight font-bold text-white ${className}`}>
      {COMING_SOON}
    </span>
  );
}
