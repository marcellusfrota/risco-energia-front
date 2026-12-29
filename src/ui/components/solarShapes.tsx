import type { ReactNode } from 'react';
import { Accent } from './iconAccent.tsx';

/** Ícones da calculadora de energia solar. Entram em `ICON_SHAPES`. */
export const SOLAR_SHAPES = {
  /** Painel solar no pé, com o sol nascendo atrás. */
  solar: (
    <>
      <Accent d="M8.2 10a3.8 3.8 0 0 1 7.6 0z" />
      <path d="M8.2 10a3.8 3.8 0 0 1 7.6 0M12 2v1.6M5.6 4.6l1.2 1.1M18.4 4.6l-1.2 1.1" />
      <path d="M6 10h12l2.5 8h-17zM12 10v8M4.8 14h14.4M12 18v3.5M8.5 21.5h7" />
    </>
  ),
  /** Bateria com o sinal de carga. */
  bateria: (
    <>
      <Accent d="M4 7.5h7.5v9H4z" />
      <rect x="3" y="6.5" width="16" height="11" rx="2.5" />
      <path d="M21.5 10.5v3M11.8 8.8 9 12.4h3.6l-2.4 3" />
    </>
  ),
  /** Um ano: a folha do calendário com a volta completa. */
  ano: (
    <>
      <rect x="3" y="5" width="18" height="5" rx="2" className="fill-sun" stroke="none" opacity={0.55} />
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4M15 14.2a3.2 3.2 0 1 0 .2 2.4M15.4 12.6v1.9h-1.9" />
    </>
  ),
  /** Pilha de moedas, para o gasto que se acumula. */
  moedas: (
    <>
      <Accent d="M4 7.5a8 3.5 0 0 1 16 0 8 3.5 0 0 1-16 0z" />
      <path d="M12 4c4.4 0 8 1.6 8 3.5S16.4 11 12 11 4 9.4 4 7.5 7.6 4 12 4z" />
      <path d="M4 7.5V12c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5V7.5M4 12v4.5C4 18.4 7.6 20 12 20s8-1.6 8-3.5V12" />
    </>
  ),
} as const satisfies Readonly<Record<string, ReactNode>>;
