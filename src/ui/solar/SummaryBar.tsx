interface Props {
  readonly parts: readonly string[];
  /** Leva ao resultado; sem ele no passo logo antes, em que o botão de continuar já faz isso. */
  readonly onShowResult?: () => void;
}

/**
 * O resultado em uma linha, preso ao pé da tela enquanto o passo está à vista: quem mexe num aparelho ou num ajuste vê a
 * conta mudar na hora.
 */
export function SummaryBar({ parts, onShowResult }: Props) {
  if (parts.length === 0) return null;
  return (
    <div className="sticky bottom-0 z-[5] -mx-[min(1.25rem,5vw)] -mb-[min(1.25rem,5vw)] flex flex-wrap items-center gap-x-1.5 rounded-b-card border-t-2 border-data bg-paper-glass px-[min(1.25rem,5vw)] py-1 min-h-14 backdrop-blur-[6px] sm:-mx-8 sm:-mb-8 sm:px-8">
      {/* Cada valor é um item da fila: a quebra acontece entre um e outro, e só no meio de um se ele não couber sozinho. */}
      <p className="contents text-note font-bold">
        {parts.map((part, index) => (
          <span key={part}>{index < parts.length - 1 ? `${part} · ` : part}</span>
        ))}
      </p>
      {onShowResult !== undefined && (
        <button
          type="button"
          onClick={onShowResult}
          className="ml-auto min-h-11 scroll-mb-0! cursor-pointer text-note font-bold text-data underline underline-offset-4 hover:text-data-dark"
        >
          Ver o resultado
        </button>
      )}
    </div>
  );
}
