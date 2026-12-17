import type { ReactNode } from 'react';

/** Número grande da tela, com a unidade menor ao lado. */
/** Número grande da tela; `qualifier` ("mais de") vem antes, em letra menor. */
export function BigNumber({ value, unit, qualifier }: { value: string; unit?: string; qualifier?: string | null }) {
  return (
    <p className="font-title text-num font-bold [font-variant-numeric:lining-nums]">
      {qualifier && <span className="mr-[0.08em] text-[0.36em] tracking-normal">{qualifier}</span>}
      {qualifier && ' '}
      {value}
      {unit && <span className="ml-[0.08em] text-[0.36em] tracking-normal">{unit}</span>}
    </p>
  );
}

export function Paragraph({ children }: { children: ReactNode }) {
  return <p className="max-w-[38rem] text-pretty">{children}</p>;
}

/** Nota de rodapé da tela: período, fonte, ressalvas. `wide` tira o limite de largura. */
export function Note({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <p className={`${wide ? '' : 'max-w-[40rem] '}text-note text-ink-2`}>{children}</p>;
}

/** Destaque secundário em caixa clara (interrupções por consumidor). */
export function Chip({ children, centered = false }: { children: ReactNode; centered?: boolean }) {
  return (
    <p
      className={`max-w-full rounded-[0.9rem] bg-white-soft px-4 py-[0.7rem] text-note [&_strong]:font-title [&_strong]:text-[1.35em] [&_strong]:font-bold ${centered ? 'justify-self-center' : 'justify-self-start'}`}
    >
      {children}
    </p>
  );
}
