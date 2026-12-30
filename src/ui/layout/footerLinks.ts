import {
  ASSISTANT_HASH, BUSINESS_HASH, COMPARE_HASH, DURATION_HASH, PRIVACY_HASH, PROJECT_HASH, REPORT_HASH, RIGHTS_HASH, SEARCH_HASH, SOLAR_HASH, SUN_TAX_HASH,
} from '../../domain/rules/addresses.ts';
import { AUDIENCES } from '../../domain/rules/audience/audiences.ts';
import { COMPARE_NAME } from '../../domain/rules/compare/texts.ts';
import { distributorsHash } from '../../domain/rules/distributor/addresses.ts';
import { INSTAGRAM_URL, PROJECT_CODE_URL } from '../../domain/rules/project/links.ts';
import { PROJECT_TITLE } from '../../domain/rules/project/project.ts';
import type { IconName } from '../components/iconShapes.tsx';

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

export interface FooterProfile {
  readonly href: string;
  readonly icon: IconName;
  readonly text: string;
  /** Completa o nome do link para o leitor de tela. */
  readonly detail: string;
}

/** Os perfis do projeto, em botões abaixo da marca. */
export const FOOTER_PROFILES: readonly FooterProfile[] = [
  { href: INSTAGRAM_URL, icon: 'instagram', text: 'Instagram', detail: 'do Luzômetro' },
  { href: PROJECT_CODE_URL, icon: 'github', text: 'GitHub', detail: 'com o código do projeto' },
];

/** As colunas do rodapé. O pedido de anúncio só aparece quando há formulário (D-037). */
export function footerColumns(outageHref: string, advertiserFormUrl: string | null): FooterColumn[] {
  return [
    {
      id: 'rodape-falta-de-luz',
      title: 'Falta de luz',
      links: [
        { href: outageHref, text: 'Estou sem luz' },
        { href: DURATION_HASH, text: 'Tempo sem luz' },
        { href: RIGHTS_HASH, text: 'Seus direitos' },
        { href: BUSINESS_HASH, text: 'Seu negócio' },
      ],
    },
    {
      id: 'rodape-energia-solar',
      title: 'Energia solar',
      links: [
        { href: SOLAR_HASH, text: 'Calculadora solar' },
        { href: SUN_TAX_HASH, text: 'Taxação do sol' },
      ],
    },
    {
      id: 'rodape-consultar',
      title: 'Consultar',
      links: [
        { href: SEARCH_HASH, text: 'Cidades' },
        { href: distributorsHash(), text: 'Distribuidoras' },
        { href: COMPARE_HASH, text: COMPARE_NAME },
        { href: REPORT_HASH, text: 'Seu município' },
        ...AUDIENCES.map(({ hash, name }) => ({ href: hash, text: name })),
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
