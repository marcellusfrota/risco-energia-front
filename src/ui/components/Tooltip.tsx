import { createContext, type ReactNode, use, useLayoutEffect, useMemo, useRef, useState } from 'react';

interface Tip {
  readonly value: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

export interface TooltipApi {
  show(value: string, label: string, x: number, y: number): void;
  hide(): void;
}

const TooltipContext = createContext<TooltipApi>({ show: () => undefined, hide: () => undefined });

const GAP = 12;
const EDGE = 8;

/**
 * Dica flutuante única, como na v1. Só complementa: os mesmos valores estão em texto ou tabela,
 * por isso ela fica escondida do leitor de tela.
 */
export function TooltipProvider({ children }: { children: ReactNode }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const api = useMemo<TooltipApi>(
    () => ({
      show: (value, label, x, y) => { setTip({ value, label, x, y }); },
      hide: () => { setTip(null); },
    }),
    [],
  );

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || !tip) return;
    const { width, height } = box.getBoundingClientRect();
    const left = Math.min(Math.max(tip.x + GAP, EDGE), window.innerWidth - width - EDGE);
    const top = tip.y - height - GAP < EDGE ? tip.y + 16 : tip.y - height - GAP;
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
  }, [tip]);

  return (
    <TooltipContext value={api}>
      {children}
      <div
        ref={ref}
        aria-hidden="true"
        hidden={!tip}
        className="pointer-events-none fixed z-20 grid max-w-64 gap-0.5 rounded-lg bg-ink px-[0.7rem] py-[0.45rem] text-[0.95rem] text-white"
      >
        {tip && (
          <>
            <strong className="text-[1.05rem]">{tip.value}</strong>
            <span>{tip.label}</span>
          </>
        )}
      </div>
    </TooltipContext>
  );
}

export function useTooltip(): TooltipApi {
  return use(TooltipContext);
}
