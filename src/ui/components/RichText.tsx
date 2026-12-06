import { Fragment } from 'react';
import type { Segment } from '../../domain/format/rich.ts';

/** Desenha uma frase do domínio, com os trechos em destaque em negrito. */
export function RichText({ segments }: { segments: readonly Segment[] }) {
  return (
    <>
      {segments.map((s, i) =>
        s.strong ? <strong key={i}>{s.text}</strong> : <Fragment key={i}>{s.text}</Fragment>,
      )}
    </>
  );
}
