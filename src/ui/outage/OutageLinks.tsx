import { outageLinks } from '../../domain/rules/outage/links.ts';

interface Props {
  readonly codes: readonly string[];
  /** Onde o link é o assunto da tela, e não uma nota: no tamanho do texto. */
  readonly prominent?: boolean;
}

/** "Está sem luz? Veja como avisar a …": um link por distribuidora do lugar; sem nenhuma, a página de escolha. */
export function OutageLinks({ codes, prominent = false }: Props) {
  return outageLinks(codes).map((link) => (
    <p key={link.href} className={prominent ? undefined : 'text-note'}>
      <a href={link.href} className="inline-block py-[0.55rem] font-bold">
        {link.text}
      </a>
    </p>
  ));
}
