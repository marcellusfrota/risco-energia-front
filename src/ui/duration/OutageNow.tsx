import { NOW_TITLE, TO_CHANCE } from '../../domain/rules/restoration/texts.ts';
import { PageLink } from '../components/PageLink.tsx';
import { useOutageHref } from '../outage/OutageEntry.tsx';

/** Para quem está sem luz agora: estas páginas contam o passado, e a chance de a luz voltar fica em "Estou sem luz". */
export function OutageNow() {
  return (
    <aside
      aria-labelledby="titulo-sem-luz-agora"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-card border-l-4 border-sun bg-white px-5 py-4"
    >
      <h2 id="titulo-sem-luz-agora" className="font-bold">
        {NOW_TITLE}
      </h2>
      <PageLink href={useOutageHref()}>{TO_CHANCE}</PageLink>
    </aside>
  );
}
