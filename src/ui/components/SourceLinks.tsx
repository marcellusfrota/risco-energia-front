import type { Source } from '../../domain/rules/about.ts';

/** Fontes de uma resposta, como links externos, em letra de nota. */
export function SourceLinks({ sources }: { sources: readonly Source[] }) {
  return (
    <p className="text-note text-ink-2">
      Fontes:{' '}
      {sources.map((source, i) => (
        <span key={source.url}>
          {i > 0 && '; '}
          <a href={source.url} target="_blank" rel="noopener">
            {source.label}
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </span>
      ))}
      .
    </p>
  );
}
