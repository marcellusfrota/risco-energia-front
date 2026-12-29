import type { ReactNode } from 'react';

/** Traço dos ícones da v1 (24×24) e a mancha de sol atrás de cada um. */
const Accent = ({ d }: { d: string }) => <path d={d} className="fill-sun" stroke="none" opacity={0.55} />;

export const ICON_SHAPES = {
  /** Lâmpada da marca (2026-12-13). */
  lampada: (
    <>
      <Accent d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2v.5h5V16c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2v.5h5V16c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
      <path d="M9.5 19h5M10.5 21.5h3" />
    </>
  ),
  relogio: (
    <>
      <Accent d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z" />
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2" />
    </>
  ),
  raio: (
    <>
      <Accent d="M13 2 4 14h7l-1 8 10-13h-7z" />
      <path d="M13 2 4 14h7l-1 8 10-13h-7z" />
    </>
  ),
  /** Conversa com um assistente: balão com o raio da casa. */
  assistente: (
    <>
      <Accent d="M12.9 6.8 8.9 11.6h3l-.8 3.6 4-4.8h-3z" />
      <path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6.5L8 21.5V18H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
      <path d="M12.9 6.8 8.9 11.6h3l-.8 3.6 4-4.8h-3z" />
    </>
  ),
  pino: (
    <>
      <circle cx="12" cy="10" r="5" className="fill-sun" stroke="none" opacity={0.55} />
      <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  semana: (
    <>
      <rect x="3" y="5" width="18" height="5" rx="2" className="fill-sun" stroke="none" opacity={0.55} />
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4M7 15h10" />
    </>
  ),
  mes: (
    <>
      <rect x="3" y="5" width="18" height="5" rx="2" className="fill-sun" stroke="none" opacity={0.55} />
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4M7.5 14h1M11.5 14h1M15.5 14h1M7.5 17.5h1M11.5 17.5h1" />
    </>
  ),
  barras: (
    <>
      <rect x="10.25" y="6" width="3.5" height="14" className="fill-sun" stroke="none" opacity={0.55} />
      <path d="M4 20h16" />
      <rect x="5" y="12" width="3.5" height="8" rx="1" />
      <rect x="10.25" y="6" width="3.5" height="14" rx="1" />
      <rect x="15.5" y="9" width="3.5" height="11" rx="1" />
    </>
  ),
  natureza: (
    <>
      <Accent d="M7 15.5a4 4 0 0 1 .4-8 5.5 5.5 0 0 1 10.4 1.6 3.3 3.3 0 0 1-.3 6.4H7z" />
      <path d="M7 15.5a4 4 0 0 1 .4-8 5.5 5.5 0 0 1 10.4 1.6 3.3 3.3 0 0 1-.3 6.4H7z" />
      <path d="M13 15.5 11 18.5h3l-2 3.5" />
    </>
  ),
  chave: (
    <>
      <circle cx="16" cy="8" r="4" className="fill-sun" stroke="none" opacity={0.55} />
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2.1 2.1 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
    </>
  ),
  carro: (
    <>
      <Accent d="M5 16v-4l2-5h10l2 5v4z" />
      <path d="M4 16v-4l2.2-5.2A1.5 1.5 0 0 1 7.6 6h8.8a1.5 1.5 0 0 1 1.4.8L20 12v4z" />
      <path d="M4 12h16" />
      <circle cx="8" cy="17" r="2" />
      <circle cx="16" cy="17" r="2" />
    </>
  ),
  outras: (
    <>
      <circle cx="12" cy="12" r="9" className="fill-sun" stroke="none" opacity={0.55} />
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12h.01M12 12h.01M16 12h.01" strokeWidth={2.5} />
    </>
  ),
  poste: (
    <>
      <rect x="6" y="6" width="12" height="2.5" className="fill-sun" stroke="none" opacity={0.55} />
      <path d="M12 3v18M6 7h12M8 11h8M6 7v2M18 7v2M9 21h6" />
    </>
  ),
  sobre: (
    <>
      <circle cx="12" cy="12" r="9" className="fill-sun" stroke="none" opacity={0.55} />
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" />
    </>
  ),
  buscar: (
    <>
      <circle cx="10.5" cy="10.5" r="6" className="fill-sun" stroke="none" opacity={0.55} />
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </>
  ),
  trocar: <path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5" />,
  nuvem: (
    <>
      <Accent d="M7 15h10a3.5 3.5 0 0 0 .4-7A5.5 5.5 0 0 0 6.6 8.6 3.2 3.2 0 0 0 7 15z" />
      <path d="M7 15h10a3.5 3.5 0 0 0 .4-7A5.5 5.5 0 0 0 6.6 8.6 3.2 3.2 0 0 0 7 15z" />
      <path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5" />
    </>
  ),
  tabela: (
    <>
      <rect x="4" y="4" width="16" height="5" className="fill-sun" stroke="none" opacity={0.55} />
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 9h16M4 14.5h16M10 9v11" />
    </>
  ),
  sacola: (
    <>
      <Accent d="M5 8h14l-1.1 11.6a1.5 1.5 0 0 1-1.5 1.4H7.6a1.5 1.5 0 0 1-1.5-1.4z" />
      <path d="M5 8h14l-1.1 11.6a1.5 1.5 0 0 1-1.5 1.4H7.6a1.5 1.5 0 0 1-1.5-1.4z" />
      <path d="M9 11V7a3 3 0 0 1 6 0v4" />
    </>
  ),
  telefone: (
    <>
      <Accent d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </>
  ),
  /** Balão de mensagem (WhatsApp e SMS), sem a marca de ninguém. */
  conversa: (
    <>
      <Accent d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
      <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
      <path d="M8 9h8M8 12.5h5" />
    </>
  ),
  site: (
    <>
      <circle cx="12" cy="12" r="9" className="fill-sun" stroke="none" opacity={0.55} />
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.7 2.6 4 5.6 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.6-4-9s1.3-6.4 4-9z" />
    </>
  ),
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
  /** Painel solar no pé, com o sol nascendo atrás. */
  solar: (
    <>
      <Accent d="M8.2 10a3.8 3.8 0 0 1 7.6 0z" />
      <path d="M8.2 10a3.8 3.8 0 0 1 7.6 0M12 2v1.6M5.6 4.6l1.2 1.1M18.4 4.6l-1.2 1.1" />
      <path d="M6 10h12l2.5 8h-17zM12 10v8M4.8 14h14.4M12 18v3.5M8.5 21.5h7" />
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
  /** Marca de escolhido (seletor de estado) e de copiado. */
  marcado: (
    <>
      <circle cx="12" cy="12" r="9" className="fill-sun" stroke="none" opacity={0.55} />
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.4 2.7 2.7L16.2 9.6" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICON_SHAPES;
