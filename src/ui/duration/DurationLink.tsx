import { durationHash } from '../../domain/rules/duration/links.ts';

/** Das páginas de falta de luz para o tempo que ela costuma durar. */
export function DurationLink() {
  return (
    <a href={durationHash()} className="inline-block justify-self-start py-[0.55rem] font-bold">
      Quanto tempo a luz costuma demorar para voltar?
    </a>
  );
}
