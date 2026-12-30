import { durationHash } from '../../domain/rules/duration/links.ts';
import { TO_CHANCE } from '../../domain/rules/restoration/texts.ts';

/** Das páginas de falta de luz para a chance de ela voltar. */
export function DurationLink() {
  return (
    <a href={durationHash()} className="inline-block justify-self-start py-[0.55rem] font-bold">
      {TO_CHANCE}
    </a>
  );
}
