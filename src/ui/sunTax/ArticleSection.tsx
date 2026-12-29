import type { ReactNode } from 'react';
import type { SunTaxSection } from '../../domain/rules/sunTax/sections.ts';
import { SourceLinks } from '../components/SourceLinks.tsx';
import { Paragraph } from '../components/text.tsx';
import { SECTION_TITLE } from '../components/TextSections.tsx';

interface Props {
  readonly section: SunTaxSection;
  /** A tabela da parte, logo depois do primeiro parágrafo. */
  readonly children?: ReactNode;
}

/** Uma parte do artigo: título, texto, a tabela, os itens e as fontes. */
export function ArticleSection({ section: { title, text: [first, ...rest], list, sources }, children }: Props) {
  return (
    <div className="grid min-w-0 gap-3">
      <h2 className={SECTION_TITLE}>{title}</h2>
      {first !== undefined && <Paragraph>{first}</Paragraph>}
      {children}
      {rest.map((paragraph) => <Paragraph key={paragraph}>{paragraph}</Paragraph>)}
      {list && (
        <ul className="grid max-w-[38rem] list-disc gap-2 pl-6">
          {list.map((item) => <li key={item}>{item}</li>)}
        </ul>
      )}
      {sources.length > 0 && <SourceLinks sources={sources} />}
    </div>
  );
}
