import type { SectionLink } from '../../domain/rules/textSection.ts';

/** Um parágrafo com links no meio da frase: cada texto de `links` vira link na primeira vez em que aparece. */
export function LinkedText({ children, links }: { children: string; links: readonly SectionLink[] }) {
  const link = links.find(({ text }) => children.includes(text));
  if (link === undefined) return children;
  const start = children.indexOf(link.text);
  return (
    <>
      {children.slice(0, start)}
      <a href={link.href} target="_blank" rel="noopener" className="font-bold">
        {link.text}
        <span className="sr-only"> (abre em nova aba)</span>
      </a>
      {children.slice(start + link.text.length)}
    </>
  );
}
