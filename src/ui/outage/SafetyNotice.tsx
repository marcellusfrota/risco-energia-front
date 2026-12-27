import { SAFETY } from '../../domain/rules/outage/texts.ts';

/** Fio partido ou caído: o que não fazer e para quem ligar. As fontes ficam no fim da página. */
export function SafetyNotice() {
  return (
    <aside aria-labelledby="titulo-seguranca" className="grid gap-1 rounded-card border-l-4 border-sun bg-white px-5 py-4 text-note">
      <h2 id="titulo-seguranca" className="font-bold">
        {SAFETY.title}
      </h2>
      <p>{SAFETY.text}</p>
      <a href="tel:193" className="inline-block justify-self-start py-[0.55rem] font-bold">
        Ligar para os bombeiros: 193
      </a>
    </aside>
  );
}
