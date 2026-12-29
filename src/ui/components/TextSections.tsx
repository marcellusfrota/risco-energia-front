import type { TextSection } from '../../domain/rules/textSection.ts';
import { TextLink } from './TextLink.tsx';
import { Paragraph } from './text.tsx';

export const SECTION_TITLE = 'font-title text-[1.5rem] leading-[1.2] font-semibold';

/** As partes de uma página de texto, uma embaixo da outra. */
export function TextSections({ sections }: { sections: readonly TextSection[] }) {
  return sections.map((section) => (
    <div key={section.title} className="grid gap-3">
      <h2 className={SECTION_TITLE}>{section.title}</h2>
      {section.text.map((paragraph) => (
        <Paragraph key={paragraph}>{paragraph}</Paragraph>
      ))}
      {section.links && (
        <div className="grid">
          {section.links.map((link) => (
            <TextLink key={link.href} href={link.href}>
              {link.text}
            </TextLink>
          ))}
        </div>
      )}
    </div>
  ));
}
