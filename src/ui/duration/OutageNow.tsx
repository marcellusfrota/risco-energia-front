import { NOW_TITLE } from '../../domain/rules/restoration/texts.ts';
import { warnLinks } from '../../domain/rules/outage/links.ts';

interface Props {
  readonly text: string;
  readonly codes: readonly string[];
}

/** Para quem está sem luz agora, onde não dá para perguntar desde quando: o que fazer e o caminho para avisar a distribuidora. */
export function OutageNow({ text, codes }: Props) {
  return (
    <aside aria-labelledby="titulo-sem-luz-agora" className="grid gap-1 rounded-card border-l-4 border-sun bg-white px-5 py-4 text-note">
      <h2 id="titulo-sem-luz-agora" className="font-bold">
        {NOW_TITLE}
      </h2>
      <p>{text}</p>
      {warnLinks(codes).map((link) => (
        <a key={link.href} href={link.href} className="inline-block justify-self-start py-[0.55rem] font-bold">
          {link.text}
        </a>
      ))}
    </aside>
  );
}
