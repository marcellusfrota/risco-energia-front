import type { ReactNode } from 'react';
import { CONTROL_SHAPES } from './controlShapes.tsx';
import { Accent } from './iconAccent.tsx';
import { SOLAR_SHAPES } from './solarShapes.tsx';

/** Traços dos ícones (24×24): os dos assuntos do site, aqui, e os dos controles e das marcas de fora. */
export const ICON_SHAPES = {
  ...CONTROL_SHAPES,
  ...SOLAR_SHAPES,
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
  /** Duas colunas lado a lado, cada uma com a barra dela. */
  comparar: (
    <>
      <rect x="13.5" y="4" width="7" height="16" rx="1.5" className="fill-sun" stroke="none" opacity={0.55} />
      <path d="M5 4h4a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 9 20H5a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 5 4z" />
      <path d="M15 4h4a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 20h-4a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 15 4z" />
      <path d="M7 16.5V8M17 16.5v-4" />
    </>
  ),
  /** Relatório: a folha com a ponta dobrada e as linhas. */
  relatorio: (
    <>
      <Accent d="M6 3h8l4.5 4.5V21H6z" />
      <path d="M14 3H7.5A1.5 1.5 0 0 0 6 4.5v15A1.5 1.5 0 0 0 7.5 21h9.5a1.5 1.5 0 0 0 1.5-1.5v-12zM14 3v4.5h4.5" />
      <path d="M9 12h6.5M9 15h6.5M9 18h4" />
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
  /** Loja: o toldo e a porta. */
  loja: (
    <>
      <Accent d="M5.5 4h13L20 9.5H4z" />
      <path d="M5.5 4h13L20 9.5a2.67 2.67 0 0 1-5.33 0 2.67 2.67 0 0 1-5.34 0 2.67 2.67 0 0 1-5.33 0zM5.5 12.5V20h13v-7.5M10 20v-4.5h4V20" />
    </>
  ),
  /** Prefeitura: o prédio com colunas. */
  prefeitura: (
    <>
      <Accent d="M12 3.5 3.5 9h17z" />
      <path d="M12 3.5 3.5 9h17zM6 9v8.5M10 9v8.5M14 9v8.5M18 9v8.5M4 17.5h16M3 20.5h18" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICON_SHAPES;
