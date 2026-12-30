import type { SectionLink, TextSection } from '../../domain/rules/textSection.ts';
import { LinkedText } from './LinkedText.tsx';
import { LinkRow } from './LinkRow.tsx';
import { PageLink } from './PageLink.tsx';
import { pageIcon } from './pageIcon.ts';
import { Paragraph } from './text.tsx';

export const SECTION_TITLE = 'font-title text-[1.5rem] leading-[1.2] font-semibold';

/** Os botões primeiro, lado a lado; os links simples embaixo, um por linha. */
function SectionLinks({ links }: { links: readonly SectionLink[] }) {
  const show = (link: SectionLink) => <PageLink key={link.href} href={link.href}>{link.text}</PageLink>;
  const buttons = links.filter((link) => pageIcon(link.href) !== null);
  const plain = links.filter((link) => pageIcon(link.href) === null);
  return (
    <>
      {buttons.length > 0 && <LinkRow>{buttons.map(show)}</LinkRow>}
      {plain.length > 0 && <div className="grid">{plain.map(show)}</div>}
    </>
  );
}

/** As partes de uma página de texto, uma embaixo da outra. */
export function TextSections({ sections }: { sections: readonly TextSection[] }) {
  return sections.map((section) => (
    <div key={section.title} className="grid gap-3">
      <h2 className={SECTION_TITLE}>{section.title}</h2>
      {section.text.map((paragraph) => (
        <Paragraph key={paragraph}><LinkedText links={section.inlineLinks ?? []}>{paragraph}</LinkedText></Paragraph>
      ))}
      {section.closing !== undefined && <Paragraph><strong>{section.closing}</strong></Paragraph>}
      {section.links && <SectionLinks links={section.links} />}
    </div>
  ));
}
