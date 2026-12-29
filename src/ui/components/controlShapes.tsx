import type { ReactNode } from 'react';
import { Accent } from './iconAccent.tsx';

/** Ícones de controles (menu, copiar, trocar) e de marcas de fora. Entram em `ICON_SHAPES`. */
export const CONTROL_SHAPES = {
  trocar: <path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5" />,
  /** Compartilhar no iPhone: a caixa aberta com a seta para cima. */
  compartilhar: (
    <>
      <Accent d="M5 10h14v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" />
      <path d="M8.5 9.5H7a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2h-1.5" />
      <path d="M12 15V3M8.5 6.2 12 2.8l3.5 3.4" />
    </>
  ),
  /** Câmera, para o Instagram, no traço da casa. Sem a mancha de sol: ela só aparece sobre o fundo escuro. */
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M16.8 7.2h.01" strokeWidth={2.5} />
    </>
  ),
  /** Gato de rosto redondo, para o GitHub, também só no traço. */
  github: (
    <>
      <path d="M9 21v-3.3c0-.9.3-1.6.8-2.1-3.2-.4-5.3-2-5.3-5.7 0-1.5.5-2.7 1.3-3.6-.2-1.1-.1-2.3.3-3.3 1.2.1 2.3.6 3.3 1.3a10.6 10.6 0 0 1 5.2 0c1-.7 2.1-1.2 3.3-1.3.4 1 .5 2.2.3 3.3.8.9 1.3 2.1 1.3 3.6 0 3.7-2.1 5.3-5.3 5.7.5.5.8 1.2.8 2.1V21" />
      <path d="M9 18.4c-2.6.7-3.7-.6-4.3-1.6-.3-.5-.7-.9-1.2-1.1" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  fechar: <path d="M6 6l12 12M18 6 6 18" />,
  /** Copiar: duas folhas sobrepostas. */
  copiar: (
    <>
      <Accent d="M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z" />
      <path d="M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z" />
      <path d="M4.5 16A1.5 1.5 0 0 1 3 14.5V5a2 2 0 0 1 2-2h9.5A1.5 1.5 0 0 1 16 4.5" />
    </>
  ),
  /** Lápis, para o que a pessoa pode digitar. */
  lapis: (
    <>
      <Accent d="M5 15.5 15.5 5 19 8.5 8.5 19 4 20z" />
      <path d="M5 15.5 15.5 5a1.4 1.4 0 0 1 2 0L19 6.5a1.4 1.4 0 0 1 0 2L8.5 19 4 20zM13 7.5l3.5 3.5" />
    </>
  ),
  /** Voltar ao começo: a volta inteira, com a seta para trás. */
  recomecar: <path d="M4 4.5V10h5.5M4.6 10a8 8 0 1 1-.4 4.5" />,
  /** Impressora com a folha saindo. */
  imprimir: (
    <>
      <Accent d="M7 14h10v7H7z" />
      <path d="M7 8V3h10v5" />
      <path d="M7 17.5H5a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2h-2" />
      <path d="M7 14h10v7H7zM17.5 11h.01" />
    </>
  ),
  /** Marca de escolhido (seletor de estado) e de copiado. */
  marcado: (
    <>
      <circle cx="12" cy="12" r="9" className="fill-sun" stroke="none" opacity={0.55} />
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.4 2.7 2.7L16.2 9.6" />
    </>
  ),
} as const satisfies Readonly<Record<string, ReactNode>>;
