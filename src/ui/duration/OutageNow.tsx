import { NOT_A_FORECAST } from '../../domain/rules/duration/texts.ts';
import { warnLinks } from '../../domain/rules/outage/links.ts';

/** Para quem está sem luz agora: o número não é uma previsão, e o caminho para avisar a distribuidora. */
export function OutageNow({ codes }: { codes: readonly string[] }) {
  return (
    <aside aria-labelledby="titulo-sem-luz-agora" className="grid gap-1 rounded-card border-l-4 border-sun bg-white px-5 py-4 text-note">
      <h2 id="titulo-sem-luz-agora" className="font-bold">
        {NOT_A_FORECAST.title}
      </h2>
      <p>{NOT_A_FORECAST.text}</p>
      {warnLinks(codes).map((link) => (
        <a key={link.href} href={link.href} className="inline-block justify-self-start py-[0.55rem] font-bold">
          {link.text}
        </a>
      ))}
    </aside>
  );
}
