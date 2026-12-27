import { outageLinks } from '../../domain/rules/outage/links.ts';

/** "Está sem luz? Veja como avisar a …": um link por distribuidora do lugar; sem nenhuma, a página de escolha. */
export function OutageLinks({ codes }: { codes: readonly string[] }) {
  return outageLinks(codes).map((link) => (
    <p key={link.href} className="text-note">
      <a href={link.href} className="inline-block py-[0.55rem] font-bold">
        {link.text}
      </a>
    </p>
  ));
}
