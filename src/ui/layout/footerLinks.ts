import {
  ASSISTANT_HASH, DURATION_HASH, PRIVACY_HASH, PROJECT_HASH, RIGHTS_HASH, SEARCH_HASH,
} from '../../domain/rules/addresses.ts';
import { distributorsHash } from '../../domain/rules/distributor/addresses.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';
import { PROJECT_TITLE } from '../../domain/rules/project/project.ts';

export interface FooterLink {
  readonly href: string;
  readonly text: string;
  /** Só nos endereços de fora: abre em outra aba, e este aviso completa o nome para o leitor de tela. */
  readonly newTab?: string;
}

export interface FooterColumn {
  readonly id: string;
  readonly title: string;
  readonly links: readonly FooterLink[];
}

/** As colunas do rodapé. O pedido de anúncio só aparece quando há formulário (D-037). */
export function footerColumns(advertiserFormUrl: string | null): FooterColumn[] {
  return [
    {
      id: 'rodape-falta-de-luz',
      title: 'Falta de luz',
      links: [
        { href: outageHash(), text: 'Estou sem luz' },
        { href: DURATION_HASH, text: 'Tempo sem luz' },
        { href: RIGHTS_HASH, text: 'Seus direitos' },
      ],
    },
    {
      id: 'rodape-consultar',
      title: 'Consultar',
      links: [
        { href: SEARCH_HASH, text: 'Cidades' },
        { href: distributorsHash(), text: 'Distribuidoras' },
      ],
    },
    {
      id: 'rodape-projeto',
      title: 'Projeto',
      links: [
        { href: PROJECT_HASH, text: PROJECT_TITLE },
        { href: ASSISTANT_HASH, text: 'Use no Claude' },
        { href: PRIVACY_HASH, text: 'Privacidade' },
        ...(advertiserFormUrl === null ? [] : [{ href: advertiserFormUrl, text: 'Anuncie', newTab: 'abre o Google Forms em nova aba' }]),
      ],
    },
  ];
}
