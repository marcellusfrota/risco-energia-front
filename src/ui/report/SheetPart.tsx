import { type ReactNode, useId } from 'react';

interface Props {
  readonly title: string;
  /** O conteúdo recebe o `id` do título, para levar o nome dele. */
  readonly children: (titleId: string) => ReactNode;
}

/** Uma parte da folha: o título e o que vem embaixo, sempre na mesma página do papel. */
export function SheetPart({ title, children }: Props) {
  const id = useId();
  return (
    <div className="grid content-start gap-2 break-inside-avoid">
      <h3 id={id} className="font-title text-[1.25rem] leading-[1.2] font-semibold text-balance">{title}</h3>
      {children(id)}
    </div>
  );
}
