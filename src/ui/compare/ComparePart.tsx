import { type ReactNode, useId } from 'react';

interface Props {
  readonly title: string;
  /** Uma linha embaixo do título. */
  readonly lead?: string;
  /** O conteúdo recebe o `id` do título, para levar o nome dele. */
  readonly children: (titleId: string) => ReactNode;
}

/** Uma parte da comparação. O título usa a largura toda, e o conteúdo fica solto dele. */
export function ComparePart({ title, lead, children }: Props) {
  const id = useId();
  return (
    <div className="grid content-start gap-4">
      <div className="grid gap-1">
        <h3 id={id} className="font-title text-[1.25rem] leading-[1.2] font-semibold">{title}</h3>
        {lead !== undefined && <p className="text-note text-pretty text-ink-2">{lead}</p>}
      </div>
      {children(id)}
    </div>
  );
}
